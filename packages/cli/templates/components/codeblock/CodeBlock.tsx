import { useState } from "react";
import { cn } from "@/lib/cn";

export interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({ code, language, showLineNumbers = false, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.split("\n");

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("group relative rounded-xl border border-slate-200 bg-slate-950", className)}>
      {language && (
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
          <span className="text-xs font-medium text-slate-400">{language}</span>
        </div>
      )}
      <button
        onClick={copy}
        className="absolute right-2 top-2 rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-400 opacity-0 transition-opacity hover:text-white group-hover:opacity-100"
      >
        {copied ? "Copied!" : "Copy"}
      </button>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-slate-100">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="block">
              {showLineNumbers && (
                <span className="mr-4 inline-block w-8 select-none text-right text-slate-600">{i + 1}</span>
              )}
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
