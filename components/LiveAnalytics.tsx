"use client";

import { useEffect, useState } from "react";

type Snapshot = {
  acceptedCallsLastHour: number;
  updatedAt: string;
  windowSeconds: number;
  scope: string;
};

export default function LiveAnalytics() {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let mounted = true;
    let timer: ReturnType<typeof setInterval>;
    const refresh = async () => {
      try {
        const response = await fetch("/api/analytics", { cache: "no-store" });
        if (!response.ok) throw new Error("Analytics indisponíveis");
        const data = (await response.json()) as Snapshot;
        if (mounted && Number.isFinite(data.acceptedCallsLastHour)) {
          setSnapshot(data);
          setUnavailable(false);
        }
      } catch {
        if (mounted) setUnavailable(true);
      }
    };
    void refresh();
    timer = setInterval(() => void refresh(), 10_000);
    return () => { mounted = false; clearInterval(timer); };
  }, []);

  return (
    <section className="glass rounded-2xl p-5" aria-labelledby="live-analytics-title">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <h2 id="live-analytics-title" className="font-semibold">Atividade do serviço</h2>
        <span className="ml-auto text-xs text-slate-500">atualiza a cada 10 s</span>
      </div>
      <p className="mt-3 text-3xl font-bold tabular-nums" aria-live="polite">
        {snapshot ? snapshot.acceptedCallsLastHour : unavailable ? "—" : "…"}
      </p>
      <p className="text-sm text-slate-600">chamadas de IA aceitas na última hora</p>
      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        {unavailable ? "Não foi possível consultar os dados agora." : snapshot?.scope ?? "Consultando métricas reais do servidor…"}
      </p>
      {snapshot && <p className="mt-1 text-xs text-slate-500">Atualizado às {new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(snapshot.updatedAt))}.</p>}
    </section>
  );
}
