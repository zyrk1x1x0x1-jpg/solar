import Legal from "@/components/Legal";
import type { Metadata } from "next";
import { CONTACT, OWNER } from "@/lib/brand";
export const metadata: Metadata = {
  title: "Política de Privacidade",
  description: "Saiba quais dados o SolKrypt utiliza, como as conversas são processadas e quais controles de privacidade estão disponíveis.",
};
export default function Page() { return <Legal title="Política de Privacidade" items={[
  ["Responsável", `${OWNER}. Contato: ${CONTACT}.`],
  ["O que guardamos", "Nome de usuário, um código derivado do seu e-mail e um hash de acesso. O e-mail e a senha não são gravados em texto. O IP é usado temporariamente para limitar abusos."],
  ["Conversas", "O histórico fica criptografado no seu navegador. Para gerar respostas, as mensagens passam pelo nosso servidor e vão para o OpenRouter e o provedor do modelo, possivelmente fora do Brasil, sujeitas às políticas deles. Não é criptografia ponta a ponta."],
  ["Cookies", "Usamos apenas o cookie necessário para manter sua sessão autenticada. Não usamos cookies de publicidade."],
  ["Finalidade e base legal", "Prestar o serviço pedido (LGPD, art. 7º, V) e proteger o sistema contra abuso (art. 7º, IX)."],
  ["Seus direitos", "Você pode excluir o histórico e a conta no aplicativo e pedir acesso ou correção pelo contato acima."],
]} />; }
