// Em memória: vale para UMA instância. Em serverless ou várias réplicas, use Redis.
const hits = new Map<string, number[]>();
export function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  const ok = list.length < limit;
  if (ok) list.push(now);
  hits.set(key, list);
  return ok;
}
// Só confie no cabeçalho se o proxy (ex.: Cloudflare) for o único caminho até o app.
export const clientIp = (r: Request) => (process.env.TRUST_PROXY === "true" && r.headers.get("cf-connecting-ip")) || "local";
// CSRF: compara a origem do navegador com a origem pública da requisição.
// APP_ORIGIN continua sendo aceita; headers forwarded cobrem HTTPS atrás de proxy.
export function sameOrigin(r: Request) {
  const supplied = r.headers.get("origin");
  if (!supplied || supplied === "null") return false;
  let origin: string;
  try {
    const parsed = new URL(supplied);
    if (parsed.origin !== supplied) return false;
    origin = parsed.origin;
  } catch { return false; }

  const allowed = new Set<string>();
  const add = (value?: string | null) => {
    if (!value) return;
    try { allowed.add(new URL(value).origin); } catch { /* configuração inválida */ }
  };
  add(process.env.APP_ORIGIN);
  add(r.url);

  const host = r.headers.get("x-forwarded-host")?.split(",", 1)[0]?.trim() || r.headers.get("host");
  const protocol = r.headers.get("x-forwarded-proto")?.split(",", 1)[0]?.trim();
  if (host && protocol && (protocol === "http" || protocol === "https")) add(`${protocol}://${host}`);
  return allowed.has(origin);
}
export const fail = (error: string, status: number) => Response.json({ error }, { status });
export async function readJson(r: Request, max: number): Promise<unknown> {
  const reader = r.body?.getReader();
  if (!reader) return null;
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if ((size += value.length) > max) return null;
    parts.push(value);
  }
  try { return JSON.parse(Buffer.concat(parts).toString()); } catch { return null; }
}
