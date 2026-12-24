import Link from "next/link";

export default function FloatingSignupCta() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-3 shadow-lg backdrop-blur md:hidden">
      <a className="btn shrink-0" href="#perguntas">Dúvidas</a>
      <Link className="primary block flex-1 text-center" href="/login">
        Criar conta grátis
      </Link>
    </div>
  );
}
