"use client";
import { useEffect, useRef, useState } from "react";

type Theme = "light" | "dark" | "system";
const KEY = "solkrypt:theme";
function readTheme(): Theme {
  if (typeof window === "undefined") return "system";
  const value = localStorage.getItem(KEY);
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}

export function useThemePreference() {
  const [theme, setTheme] = useState<Theme>("system");
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      setTheme(readTheme());
      return;
    }
    localStorage.setItem(KEY, theme);
  }, [theme]);
  return [theme, setTheme] as const;
}

export default function Settings({ open, onClose, theme, setTheme }: {
  open: boolean; onClose: () => void; theme: Theme; setTheme: (theme: Theme) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!open) return;
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    setStatus("");
    let active = true;
    fetch("/api/account").then(async (r) => {
      if (r.status === 401) { location.assign("/login"); return null; }
      if (!r.ok) throw new Error("Não foi possível carregar o perfil.");
      return r.json() as Promise<{name: string}>;
    }).then((data) => { if (active && data) setName(data.name); }).catch(() => { if (active) setStatus("Não foi possível carregar o perfil."); });
    return () => { active = false; if (el.open) el.close(); };
  }, [open]);
  useEffect(() => { if (open && name) nameInput.current?.focus(); }, [open, name]);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true); setStatus("");
    try {
      const response = await fetch("/api/account", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim() }) });
      if (response.status === 401) { location.assign("/login"); return; }
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Não foi possível salvar o nome.");
      setName(result.name); setStatus("Nome salvo.");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Não foi possível salvar o nome."); }
    finally { setLoading(false); }
  }
  if (!open) return null;
  return <dialog ref={dialog} aria-labelledby="settings-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }} className="settings-dialog">
    <div className="settings-panel">
      <div className="flex items-start justify-between gap-3"><div><h2 id="settings-title" className="text-xl font-semibold">Configurações</h2><p className="mt-1 text-sm text-slate-600">Preferências do seu perfil e aparência.</p></div><button type="button" className="btn" onClick={onClose} aria-label="Fechar configurações">Fechar</button></div>
      <form onSubmit={save} className="mt-6 space-y-4">
        <div><label htmlFor="display-name" className="mb-1 block text-sm font-medium">Nome de exibição</label><input ref={nameInput} id="display-name" className="input w-full" autoComplete="nickname" maxLength={60} required value={name} onChange={(e) => setName(e.target.value)} /></div>
        <button className="primary" type="submit" disabled={loading || !name.trim()}>{loading ? "Salvando…" : "Salvar nome"}</button>
        <p className="min-h-5 text-sm" role="status" aria-live="polite">{status}</p>
      </form>
      <fieldset className="mt-5"><legend className="mb-2 text-sm font-medium">Tema</legend><div className="grid grid-cols-3 gap-2">{([ ["light", "Claro"], ["dark", "Escuro"], ["system", "Sistema"] ] as const).map(([value, label]) => <button type="button" key={value} aria-pressed={theme === value} className={`btn ${theme === value ? "theme-choice-active" : ""}`} onClick={() => setTheme(value)}>{label}</button>)}</div><p className="mt-2 text-xs text-slate-600">A preferência fica salva neste navegador. “Sistema” segue a configuração do dispositivo.</p></fieldset>
    </div>
  </dialog>;
}
