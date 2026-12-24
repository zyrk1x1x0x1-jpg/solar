"use client";
import { useEffect, useState } from "react";
import { seal } from "@/lib/vault";
export default function CipherDemo() {
  const [text, setText] = useState("Plano da reunião de sexta");
  const [key, setKey] = useState<CryptoKey>();
  const [out, setOut] = useState("");
  useEffect(() => { crypto.subtle?.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt"]).then(setKey); }, []);
  useEffect(() => { let stale = false; if (key) seal(key, text).then((v) => { if (!stale) setOut(v); }); return () => { stale = true; }; }, [key, text]);
  return (<div className="rise glass float p-6">
    <label className="text-sm">Escreva algo<input className="input mt-1 w-full bg-white" maxLength={80} value={text} onChange={(e) => setText(e.target.value)} /></label>
    <p className="mt-4 text-sm text-slate-600">Assim fica guardado no histórico:</p>
    <p key={out} className="rise mt-1 min-h-20 break-all font-mono text-sm text-brand">{out}</p>
  </div>);
}
