"use client";
import { useEffect, useRef, useState } from "react";
import { MODELS, MODEL_KEYS, type ModelKey } from "@/lib/models";
import { dropKey, loadKey, open as unseal, seal } from "@/lib/vault";
import { Markdown } from "./ui/Markdown";
import Settings, { useThemePreference } from "./Settings";
type Msg = { role: "user" | "assistant"; content: string };
type Conv = { id: string; messages: Msg[] };
export default function Chat({ uid }: { uid: string }) {
  const key = useRef<CryptoKey>(null);
  const [model, setModel] = useState<ModelKey>("chatgpt");
  const [convs, setConvs] = useState<Conv[]>([]);
  const [id, setId] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useThemePreference();
  const abort = useRef<AbortController>(null);
  const messages = convs.find((c) => c.id === id)?.messages ?? [];
  useEffect(() => {
    setOpen(innerWidth >= 768);
    (async () => {
      const k = await loadKey(uid);
      if (!k) throw 0;
      const data = localStorage.getItem(`vault:${uid}`);
      if (data) setConvs(await unseal(k, data));
      key.current = k; setId(crypto.randomUUID());
    })().catch(() => fetch("/api/auth", { method: "DELETE" }).then(() => location.assign("/login")));
  }, [uid]);
  useEffect(() => {
    if (!key.current) return;
    let stale = false;
    seal(key.current, convs.slice(0, 30)).then((v) => { if (!stale) localStorage.setItem(`vault:${uid}`, v); }).catch(() => setError("Não foi possível salvar o histórico."));
    return () => { stale = true; };
  }, [convs, uid]);
  const save = (cid: string, m: Msg[]) => setConvs((all) => [{ id: cid, messages: m }, ...all.filter((c) => c.id !== cid)]);
  async function send() {
    const content = text.trim();
    if (!content || busy || !id) return;
    const cid = id, history: Msg[] = [...messages, { role: "user", content }];
    setText(""); setError(""); setBusy(true); save(cid, history);
    abort.current = new AbortController();
    try {
      const res = await fetch("/api/chat", { method: "POST", signal: abort.current.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: history.slice(-19).map((m) => ({ ...m, content: m.content.slice(0, 8000) })) }) });
      if (res.status === 401) return location.assign("/login");
      if (!res.ok || !res.body) {
        let message = `O servidor retornou HTTP ${res.status}.`;
        try {
          const data: unknown = await res.json();
          if (data && typeof data === "object" && "error" in data && typeof data.error === "string") message = data.error;
        } catch { /* resposta vazia ou não JSON */ }
        throw new Error(message);
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "", answer = "", done = false;
      for (;;) {
        const r = await reader.read();
        if (r.done) break;
        const events = (buf += r.value).split("\n\n");
        buf = events.pop() ?? "";
        for (const e of events) {
          if (e === "data: [DONE]") done = true;
          else { answer += JSON.parse(e.slice(6)); save(cid, [...history, { role: "assistant", content: answer }]); }
        }
      }
      if (!done) throw new Error("A resposta foi interrompida. Tente de novo.");
    } catch (e) { if ((e as Error).name !== "AbortError") setError((e as Error).message); }
    finally { setBusy(false); }
  }
  const reset = (next: string) => { abort.current?.abort(); setId(next); setError(""); if (innerWidth < 768) setOpen(false); };
  return (<div className="app-shell flex h-dvh" data-theme={theme}>
    <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} theme={theme} setTheme={setTheme} />
    {open && <aside className="fixed inset-y-0 z-10 flex w-64 flex-col gap-2 border-r border-line bg-soft p-3 md:static">
      <button className="btn" onClick={() => reset(crypto.randomUUID())}>Nova conversa</button>
      <nav className="flex-1 overflow-y-auto">{convs.map((c) => <button key={c.id} onClick={() => reset(c.id)} className={`block w-full truncate rounded-md p-2 text-left text-sm ${c.id === id ? "bg-white text-brand" : ""}`}>{c.messages[0]?.content}</button>)}</nav>
      <button className="btn" onClick={() => { if (confirm("Excluir todo o histórico deste navegador?")) { setConvs([]); reset(crypto.randomUUID()); } }}>Excluir histórico</button>
      <button className="btn" onClick={async () => { if (!confirm("Excluir sua conta e o histórico? Não há como desfazer.")) return; const r = await fetch("/api/account", { method: "DELETE" }); if (!r.ok) return setError("Não foi possível excluir a conta."); localStorage.removeItem(`vault:${uid}`); await dropKey(uid); location.assign("/"); }}>Excluir conta</button>
      <button className="btn" onClick={() => dropKey(uid).then(() => fetch("/api/auth", { method: "DELETE" })).then(() => location.assign("/"))}>Sair</button>
      <button className="btn" onClick={() => setSettingsOpen(true)}>Configurações</button>
    </aside>}
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="border-b border-line p-3"><button className="btn relative z-20 md:z-0" aria-expanded={open} onClick={() => setOpen(!open)}>Histórico</button>
        <button className="btn ml-2" onClick={() => setSettingsOpen(true)}>Configurações</button>
        <select aria-label="Modelo" className="btn ml-2" value={model} onChange={(e) => setModel(e.target.value as ModelKey)}>{MODEL_KEYS.map((k) => <option key={k} value={k}>{MODELS[k].name}</option>)}</select></header>
      <section className="mx-auto w-full max-w-3xl flex-1 space-y-6 overflow-y-auto p-4" aria-live="polite">
        {!messages.length && <p className="text-slate-600">Peça um resumo, um rascunho ou um plano para o seu dia.</p>}
        {messages.map((m, i) => m.role === "user" ? <p key={i} className="rise ml-auto w-fit max-w-[85%] whitespace-pre-wrap rounded-xl bg-soft p-3">{m.content}</p> : <div key={i} className="rise"><Markdown text={m.content} /></div>)}
        {busy && messages.at(-1)?.role === "user" && <div className="dots" role="status" aria-label="Gerando resposta"><i /><i /><i /></div>}
        {error && <p role="alert" className="rounded-lg border border-red-200 p-3 text-red-700">{error}</p>}
      </section>
      <div className="mx-auto flex w-full max-w-3xl gap-2 p-4">
        <textarea aria-label="Mensagem" className="input flex-1 resize-none" rows={2} maxLength={8000} value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
        <button className="primary" onClick={busy ? () => abort.current?.abort() : send}>{busy ? "Parar" : "Enviar"}</button>
      </div>
      <p className="px-4 pb-2 text-center text-xs text-slate-600">Suas mensagens são enviadas a um provedor de IA. Não inclua dados sensíveis.</p>
    </main>
  </div>);
}
