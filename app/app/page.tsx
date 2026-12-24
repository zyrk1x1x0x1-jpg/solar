import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Chat from "@/components/Chat";
import { getSession } from "@/lib/security/session";
export const metadata: Metadata = {
  title: "Espaço de conversa",
  description: "Área privada do SolKrypt para conversar com modelos de inteligência artificial.",
  robots: { index: false, follow: false },
};
export default async function Page() { const s = await getSession(); if (!s) redirect("/login"); return <Chat uid={s.id} />; }
