import { useRef, useState, type ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
function Pre(props: ComponentProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [ok, setOk] = useState(false);
  return (<div className="relative my-3">
    <button className="btn absolute right-2 top-2 text-xs" onClick={() => navigator.clipboard.writeText(ref.current?.textContent ?? "").then(() => setOk(true))}>{ok ? "Copiado" : "Copiar código"}</button>
    <pre ref={ref} className="overflow-x-auto rounded-lg border border-line bg-soft p-4 pt-12 font-mono text-sm">{props.children}</pre>
  </div>);
}
// HTML bruto é ignorado. Imagens são bloqueadas para evitar vazamento de dados por URL.
export const Markdown = ({ text }: { text: string }) => (
  <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]} disallowedElements={["img"]}
    components={{ pre: Pre, a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children} ({href})</a> }}>{text}</ReactMarkdown></div>
);
