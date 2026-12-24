# Rodar
`cp .env.example .env.local`, preencha `AI_API_KEY` (ou `API_KEY`) com uma chave de um provedor compatível com OpenAI (o padrão é OpenRouter), depois `npm install && npm run dev`. A URL aceita `AI_BASE_URL` (ou `BASE_URL`). O catálogo usa os seis aliases do executável de referência: `chatgpt`, `claude`, `gemini`, `deepseek`, `llama` e `mistralai`.
O login do SolKrypt não exige Google OAuth nem e-mail externo. A conversa com modelos externos exige uma chave de API do provedor de IA; essa chave não é uma conta Google. Se `SESSION_SECRET` ficar vazia ou for curta, o app gera uma chave local. Os dados usam `DATA_DIR`, `data/` ou, como último recurso, `/tmp`; para não perder contas entre reinicializações, configure `DATA_DIR` como armazenamento persistente e gravável.

# Checklist de produção
- [ ] Chave nova da IA, com limite de gastos no painel do provedor
- [ ] `DATA_DIR` em armazenamento persistente e gravável (ou `SESSION_SECRET` forte no cofre da hospedagem)
- [ ] APP_ORIGIN com o domínio HTTPS exato
- [ ] Uma única instância, ou trocar o rate limit em memória por Redis
- [ ] Cloudflare: proxy ativo, WAF gerenciado, limite em /api/*, origem fechada a acesso direto; só então TRUST_PROXY=true
- [ ] Conferir que logs, APM e WAF não gravam o corpo das requisições
- [ ] Política de privacidade (LGPD): base legal, provedor, transferência internacional, contato
- [ ] `npm audit`, varredura de segredos e teste de CSP, CSRF, XSS e 429
- [ ] Disco persistente e backup de `data/users.json`
- [ ] Sem recuperação de senha: perder a senha é perder o histórico
- [ ] Sair não revoga um cookie já copiado (vale até 8 h); trocar SESSION_SECRET derruba todas as sessões
- [ ] Contra deface: 2FA na hospedagem, GitHub, domínio e Cloudflare; aplicação em usuário sem permissão de escrita fora de `data/`
- [ ] Preencher OWNER e CONTACT em lib/brand.ts e revisar os termos com um advogado
