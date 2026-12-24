"use client";
import { useState } from "react";
import { derive, saveKey } from "@/lib/vault";

async function readApiResponse(response: Response): Promise<Record<string, unknown>> {
  const text = await response.text();
  if (!text.trim()) throw new Error(`O servidor não retornou dados (HTTP ${response.status}). Confira a configuração do app e tente novamente.`);
  try {
    const value: unknown = JSON.parse(text);
    if (value && typeof value === "object") return value as Record<string, unknown>;
  } catch { /* resposta HTML ou JSON truncado */ }
  throw new Error(`Resposta inválida do servidor (HTTP ${response.status}). Tente novamente mais tarde.`);
}

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function enter(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const email = f.email.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_.@+-]{2,79}$/.test(email)) return setError("Use um identificador de 3 a 80 caracteres: letras, números, ponto, hífen, sublinhado, + ou @.");
    if (mode === "register" && (f.password.length < 12 || f.password !== f.confirm)) return setError("Use 12 caracteres ou mais e repita a mesma senha.");
    setBusy(true); setError("");
    try {
      const { auth, key } = await derive(email, f.password);
      const r = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode, email, auth, name: f.name, accept: f.accept === "on" }) });
      const data = await readApiResponse(r);
      if (!r.ok) throw new Error(typeof data.error === "string" ? data.error : "Não foi possível entrar. Tente novamente.");
      if (typeof data.uid !== "string") throw new Error("O servidor não confirmou a conta. Tente novamente.");
      await saveKey(data.uid, key);
      location.assign("/app");
    } catch (err) { setError((err as Error).message || "Falha de conexão. Verifique sua internet e tente novamente."); setBusy(false); }
  }
  return (<form onSubmit={enter} method="post" className="rise glass mx-auto my-12 flex max-w-sm flex-col gap-3 p-7">
    <h1 className="text-2xl font-bold">{mode === "login" ? "Entrar no SolKrypt" : "Criar conta"}</h1>
    <label>Usuário ou e-mail<input name="email" type="text" required minLength={3} maxLength={80} autoComplete="username" className="input w-full" /></label>
    <p className="text-sm text-slate-600">Não precisa de conta Google nem confirmar e-mail. Use um identificador e uma senha exclusivos do SolKrypt.</p>
    <label>Senha<input name="password" type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} className="input w-full" /></label>
    {mode === "register" && <>
      <label>Repita a senha<input name="confirm" type="password" required autoComplete="new-password" className="input w-full" /></label>
      <label>Nome de exibição<input name="name" required minLength={3} maxLength={32} className="input w-full" /></label>
      <label className="text-sm"><input name="accept" type="checkbox" required /> Li e aceito os <a className="underline" href="/termos" target="_blank">Termos de Uso</a> e a <a className="underline" href="/privacidade" target="_blank">Política de Privacidade</a>.</label>
      <p className="text-sm text-slate-600">Use uma senha exclusiva com pelo menos 12 caracteres. Guarde-a: não há recuperação de senha.</p>
    </>}
    <button className="primary" disabled={busy}>{busy ? "Protegendo…" : mode === "login" ? "Entrar" : "Criar conta"}</button>
    <button type="button" className="btn" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Criar uma conta" : "Já tenho conta"}</button>
    <p role="alert" className="text-red-700">{error}</p>
  </form>);
}
