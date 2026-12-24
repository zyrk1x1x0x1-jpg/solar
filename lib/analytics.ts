const WINDOW_MS = 60 * 60 * 1000;

type AnalyticsStore = { acceptedCalls: number[] };
const globalStore = globalThis as typeof globalThis & { __solkryptAnalytics?: AnalyticsStore };
const store = (globalStore.__solkryptAnalytics ??= { acceptedCalls: [] });

function prune(now: number) {
  const cutoff = now - WINDOW_MS;
  let first = 0;
  while (first < store.acceptedCalls.length && store.acceptedCalls[first] < cutoff) first += 1;
  if (first > 0) store.acceptedCalls.splice(0, first);
}

/** Registra somente uma solicitação aceita pelo provedor; nunca armazena mensagens ou identificadores. */
export function recordAcceptedModelCall() {
  const now = Date.now();
  prune(now);
  store.acceptedCalls.push(now);
}

export function getLiveAnalytics() {
  const now = Date.now();
  prune(now);
  return {
    acceptedCallsLastHour: store.acceptedCalls.length,
    updatedAt: new Date(now).toISOString(),
    windowSeconds: WINDOW_MS / 1000,
    scope: "Somente esta instância do servidor; dados em memória, reiniciados quando o processo reinicia.",
  };
}
