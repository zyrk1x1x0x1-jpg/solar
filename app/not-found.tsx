import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Página não encontrada",
  description: "Não encontramos este endereço. Volte ao início do SolKrypt ou acesse sua conta.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[80dvh] max-w-3xl flex-col items-center justify-center px-5 text-center">
      <p className="font-mono text-sm font-semibold tracking-[0.3em] text-slate-500">ERRO 404</p>
      <h1 className="chrome mt-4 text-4xl font-bold md:text-6xl">Este caminho não existe</h1>
      <p className="mt-4 max-w-lg text-slate-600">O endereço pode ter mudado ou estar incorreto. Você pode voltar ao início ou entrar na sua conta.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link className="primary" href="/">Voltar ao início</Link>
        <Link className="btn" href="/login">Entrar</Link>
      </div>
    </main>
  );
}
