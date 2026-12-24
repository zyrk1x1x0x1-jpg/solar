import Legal from "@/components/Legal";
import type { Metadata } from "next";
import { CONTACT, OWNER } from "@/lib/brand";
export const metadata: Metadata = {
  title: "Termos de Uso",
  description: "Leia as condições de uso do SolKrypt, incluindo limites, contas e informações importantes sobre respostas geradas por IA.",
};
export default function Page() { return <Legal title="Termos de Uso" items={[
  ["Serviço", `O SolKrypt, mantido por ${OWNER}, é um assistente que usa modelos de IA de terceiros.`],
  ["Sua conta", "É preciso ter 18 anos ou mais. Você responde pelo uso da conta e pela senha, que não pode ser recuperada."],
  ["Uso proibido", "Atividades ilegais, fraude, assédio, criação de malware, ataques ao serviço, automação abusiva ou tentativa de burlar limites."],
  ["Respostas da IA", "Podem conter erros. Confira o que for importante; elas não substituem orientação médica, jurídica ou financeira."],
  ["Limites e suspensão", "Há limites de uso. Contas que violarem estes termos podem ser suspensas, e o serviço pode mudar ou ser encerrado."],
  ["Contato e lei aplicável", `${CONTACT}. Aplica-se a lei brasileira, preservados os direitos do consumidor.`],
]} />; }
