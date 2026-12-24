import Link from "next/link";
import CipherDemo from "@/components/CipherDemo";
import FloatingSignupCta from "@/components/FloatingSignupCta";
import LiveAnalytics from "@/components/LiveAnalytics";
import { MODELS } from "@/lib/models";

const steps = [
  ["Crie sua conta", "A chave do histórico é gerada no seu navegador a partir da senha, que não é enviada."],
  ["Escolha um modelo", "Use diferentes assistentes na mesma experiência e selecione o que combina com a tarefa."],
  ["Converse e guarde", "As respostas chegam ao vivo. O histórico é criptografado no navegador antes de ser armazenado."],
];

const faq = [
  ["O que é o SolKrypt?", "É um espaço para conversar com modelos de IA diferentes e manter seu histórico de conversas criptografado no navegador."],
  ["Minhas conversas são totalmente privadas do provedor de IA?", "Não. Para gerar uma resposta, o texto da conversa é enviado ao provedor do modelo, que precisa processá-lo. O histórico armazenado pelo SolKrypt é criptografado no navegador; isso não significa criptografia ponta a ponta durante o processamento pelo modelo."],
  ["O que acontece se eu esquecer minha senha?", "A chave do histórico depende da senha e não há recuperação do histórico criptografado. Guarde sua senha com cuidado."],
  ["Posso abrir meu histórico em outro aparelho?", "O histórico fica no navegador em que foi criado e não é sincronizado automaticamente entre aparelhos."],
  ["Quais modelos posso usar?", "No momento, há seis modelos disponíveis. Você pode ver os nomes e usos indicados na seção de modelos desta página."],
];

export default function Home() {
  return (
    <main className="stagger mx-auto max-w-5xl px-5 py-6 pb-24 md:pb-6">
      <nav aria-label="Navegação principal" className="flex flex-wrap items-center justify-between gap-3">
        <Link className="text-lg font-bold" href="/" aria-label="SolKrypt, início">SolKrypt</Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <a href="#modelos">Modelos</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#feedback">Feedback</a>
          <a href="#perguntas">FAQ</a>
          <Link className="btn" href="/login">Entrar</Link>
        </div>
      </nav>

      <section className="grid items-center gap-10 py-16 md:grid-cols-2">
        <div className="rise">
          <h1 className="chrome text-4xl font-bold tracking-tight md:text-6xl">Vários assistentes de IA. Seu histórico protegido.</h1>
          <p className="my-5 text-slate-600">Converse, escreva, programe e planeje com seis modelos atuais. O histórico é criptografado no seu navegador; para responder, o modelo escolhido ainda precisa receber e processar sua mensagem.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link className="primary" href="/login">Começar agora</Link>
            <a className="text-sm font-medium text-brand underline underline-offset-4" href="#como-funciona">Entenda como funciona</a>
          </div>
        </div>
        <CipherDemo />
      </section>

      <section id="modelos" className="scroll-mt-6">
        <h2 className="text-2xl font-semibold">Seis modelos para diferentes tarefas</h2>
        <p className="mt-2 text-slate-600">Escolha o assistente que melhor se encaixa no que você quer fazer.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">{Object.values(MODELS).map((m) => <article key={m.id} className="lift glass p-5"><h3 className="font-semibold">{m.name}</h3><p className="mt-1 text-sm text-slate-500">{m.provider}</p><p className="mt-2 text-slate-600">{m.use}</p></article>)}</div>
      </section>

      <section id="como-funciona" className="scroll-mt-6">
        <h2 className="mt-14 text-2xl font-semibold">Como funciona</h2>
        <ol className="mt-4 grid gap-6 md:grid-cols-3">{steps.map(([title, description], i) => <li key={title} className="border-t-2 border-brand pt-3"><h3 className="font-semibold">{i + 1}. {title}</h3><p className="mt-1 text-slate-600">{description}</p></li>)}</ol>
      </section>

      <section id="feedback" className="scroll-mt-6 my-14 rounded-xl bg-soft p-8">
        <h2 className="text-2xl font-semibold">Feedback da comunidade</h2>
        <p className="mt-3 max-w-3xl text-slate-600">Ainda não temos relatos de usuários verificados para compartilhar. Queremos ouvir sua experiência: experimente o SolKrypt e, se desejar, compartilhe sua opinião conosco.</p>
        <Link className="primary mt-5 inline-block" href="/login">Experimentar o SolKrypt</Link>
      </section>

      <section className="my-12" aria-label="Métricas em tempo real">
        <LiveAnalytics />
      </section>

      <section id="perguntas" className="scroll-mt-6">
        <h2 className="text-2xl font-semibold">Privacidade e perguntas frequentes</h2>
        {faq.map(([question, answer]) => <details key={question} className="mt-3 rounded-lg border border-line p-4"><summary className="font-medium">{question}</summary><p className="rise mt-2 max-w-prose text-slate-600">{answer}</p></details>)}
      </section>

      <section className="my-14 rounded-xl bg-soft p-8 text-center">
        <p className="mb-2 text-xl font-semibold">Pronto para experimentar?</p>
        <p className="mb-5 text-slate-600">Crie sua conta e escolha entre seis modelos.</p>
        <Link className="primary" href="/login">Criar conta</Link>
      </section>

      <footer className="flex flex-wrap gap-4 border-t border-line py-6 text-sm"><Link href="/termos">Termos de Uso</Link><Link href="/privacidade">Política de Privacidade</Link></footer>
      <FloatingSignupCta />
    </main>
  );
}
