import Link from "next/link";
export default function Legal({ title, items }: { title: string; items: [string, string][] }) {
  return (<main className="rise glass mx-auto my-10 max-w-2xl p-8"><Link href="/" className="underline">Voltar</Link><h1 className="mt-4 text-3xl font-bold">{title}</h1><p className="text-sm text-slate-600">Atualizado em 24/12/2026</p>
    {items.map(([h, t]) => <section key={h} className="mt-6"><h2 className="font-semibold">{h}</h2><p className="mt-1">{t}</p></section>)}</main>);
}
