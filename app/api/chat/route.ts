import { z } from "zod";
import { MODELS, MODEL_KEYS } from "@/lib/models";
import { getSession } from "@/lib/security/session";
import { allow, clientIp, fail, readJson, sameOrigin } from "@/lib/security/guard";
import { recordAcceptedModelCall } from "@/lib/analytics";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function serverSetting(...names: string[]) {
  for (const name of names) {
    const value = process.env[name]?.trim();
    if (value) return value;
  }
  try {
    const lines = readFileSync(join(process.cwd(), ".env.local"), "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const split = trimmed.indexOf("=");
      if (split < 0) continue;
      const key = trimmed.slice(0, split).trim();
      if (!names.includes(key)) continue;
      let value = trimmed.slice(split + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (value) return value;
    }
  } catch { /* configuração de hospedagem pode não incluir arquivo local */ }
  return "";
}

const schema = z.strictObject({
  model: z.enum(MODEL_KEYS),
  messages: z.array(z.strictObject({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(8000) })).min(1).max(20),
}).refine((b) => b.messages.reduce((n, m) => n + m.content.length, 0) <= 24000);
const SYSTEM_PROMPT = "Você é o SolKrypt, um assistente de produtividade. Responda no idioma do usuário, em Markdown claro e direto. Priorize precisão em vez de agradar: não invente fatos, fontes, citações, números ou capacidades. Se não souber ou não puder verificar algo, diga isso explicitamente e diferencie fatos, estimativas e opiniões. Para fatos atuais ou de alto impacto, avise quando for necessária confirmação em fonte oficial e nunca alegue ter pesquisado na internet se não pesquisou. Mostre premissas e etapas essenciais em cálculos; peça esclarecimento quando a ambiguidade puder mudar a resposta. Não apresente aconselhamento médico, jurídico ou financeiro como certeza profissional.";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Origem não permitida.", 403);
  const user = await getSession();
  if (!user) return fail("Sessão expirada. Entre novamente.", 401);
  const body = schema.safeParse(await readJson(req, 100_000));
  if (!body.success) return fail("Mensagem inválida ou longa demais. Comece uma nova conversa.", 400);
  // Chaves fixas além da sessão: um novo login não zera a cota.
  if (!allow(`m:${user.id}`, 10, 60_000) || !allow(`ip:${clientIp(req)}`, 20, 60_000) || !allow(`dia:${user.id}`, 30, 86400_000) || !allow("dia", 200, 86400_000))
    return fail("Limite de uso atingido. Tente mais tarde.", 429);
  const apiKey = serverSetting("AI_API_KEY", "API_KEY");
  if (!apiKey) return fail("A IA não está configurada: AI_API_KEY/API_KEY não foi encontrada no ambiente nem em .env.local na raiz do servidor.", 503);
  const baseUrl = (serverSetting("AI_BASE_URL", "BASE_URL") || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
  let endpoint: URL;
  try {
    endpoint = new URL(`${baseUrl}/chat/completions`);
    if (endpoint.protocol !== "https:" && endpoint.hostname !== "localhost") throw new Error("Protocolo inválido");
  } catch {
    return fail("AI_BASE_URL/BASE_URL inválida. Use a URL base do provedor, por exemplo https://openrouter.ai/api/v1.", 500);
  }
  const up = await fetch(endpoint, {
    method: "POST",
    signal: AbortSignal.any([req.signal, AbortSignal.timeout(60_000)]),
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODELS[body.data.model].id, stream: true, max_tokens: 1024,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...body.data.messages] }),
  }).catch(() => null);
  if (!up) return fail("Não foi possível conectar ao provedor de IA. Verifique AI_BASE_URL e a conexão do servidor.", 502);
  if (!up.ok) {
    if (up.status === 401 || up.status === 403) return fail("O provedor de IA recusou a chave API_KEY/AI_API_KEY. Confira se está correta e ativa.", 502);
    if (up.status === 402) return fail("O provedor de IA recusou a solicitação por saldo ou créditos insuficientes.", 502);
    if (up.status === 404) return fail("O provedor não encontrou esse modelo. Confira o ID selecionado.", 502);
    if (up.status === 429) return fail("O provedor de IA atingiu o limite de uso. Aguarde ou confira seus créditos.", 429);
    return fail(`O provedor de IA retornou erro HTTP ${up.status}. Confira a configuração da conta e do modelo.`, 502);
  }
  if (!up.body) return fail("O provedor de IA respondeu sem conteúdo. Tente novamente.", 502);
  recordAcceptedModelCall();
  let buf = "";
  const enc = new TextEncoder(), dec = new TextDecoder();
  const sse = new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, out) {
      const lines = (buf += dec.decode(chunk, { stream: true })).split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const data = line.slice(6).trim();
        if (data === "[DONE]") { out.enqueue(enc.encode("data: [DONE]\n\n")); continue; }
        try {
          const t = JSON.parse(data).choices?.[0]?.delta?.content;
          if (t) out.enqueue(enc.encode(`data: ${JSON.stringify(t)}\n\n`));
        } catch {}
      }
    },
  });
  return new Response(up.body.pipeThrough(sse), { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" } });
}
