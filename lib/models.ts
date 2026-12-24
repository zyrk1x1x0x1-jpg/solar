export const MODELS = {
  chatgpt: { name: "OpenAI: GPT-6.2 Sol", id: "openai/gpt-6.2-sol", provider: "OpenAI", use: "Assistente geral e tarefas complexas" },
  claude: { name: "Claude 4.6 Sonnet", id: "anthropic/claude-sonnet-4.6", provider: "Anthropic", use: "Escrita, análise e programação" },
  gemini: { name: "Gemini Flash 3.5", id: "google/gemini-3.5-flash-lite", provider: "Google", use: "Respostas rápidas e tarefas gerais" },
  deepseek: { name: "DeepSeek V4.1 Flash 1214", id: "deepseek/deepseek-v4.1-flash-1214", provider: "DeepSeek", use: "Raciocínio e programação" },
  llama: { name: "LLaMA 3.2 3B Instruct", id: "meta-llama/llama-3.2-3b-instruct", provider: "Meta", use: "Modelo compacto para tarefas gerais" },
  mistralai: { name: "Ministral-3b-2512", id: "mistralai/ministral-3b-2512", provider: "Mistral", use: "Modelo compacto e rápido" },
} as const;
export type ModelKey = keyof typeof MODELS;
export const MODEL_KEYS = Object.keys(MODELS) as [ModelKey, ...ModelKey[]];
