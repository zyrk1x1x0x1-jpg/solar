import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
export const dynamic = "force-dynamic"; // necessário para o nonce da CSP
export const metadata: Metadata = {
  title: { default: `${BRAND} — seus modelos de IA em um só lugar`, template: `%s | ${BRAND}` },
  description: "Converse com vários modelos de IA em um espaço simples e privado. Compare respostas, escolha o modelo ideal e mantenha seu histórico criptografado no navegador.",
  applicationName: BRAND,
  keywords: ["assistente de IA", "modelos de IA", "chat com IA", "privacidade", "SolKrypt"],
  openGraph: {
    title: `${BRAND} — seus modelos de IA em um só lugar`,
    description: "Um jeito simples de conversar com vários modelos de IA, com foco em clareza e privacidade.",
    siteName: BRAND,
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `${BRAND} — seus modelos de IA em um só lugar`,
    description: "Converse com vários modelos de IA em um espaço simples e privado.",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
