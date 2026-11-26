import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface MathTextProps {
  text: string;
  inline?: boolean;
  className?: string;
}

/**
 * Renders Bengali/English prose with crisp inline & block KaTeX math expressions.
 */
export function MathText({ text, inline = false, className = "" }: MathTextProps) {
  if (!text) return null;

  if (inline) {
    return (
      <span className={`inline [&>p]:inline [&>p]:m-0 ${className}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
          {text}
        </ReactMarkdown>
      </span>
    );
  }

  return (
    <div
      className={`prose prose-slate dark:prose-invert max-w-none prose-p:my-1.5 prose-p:leading-relaxed [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_.katex-display]:overflow-x-auto ${className}`}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {text}
      </ReactMarkdown>
    </div>
  );
}
