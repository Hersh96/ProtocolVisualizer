import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

export interface CodeSample {
  label: string;
  language: "c" | "cpp" | "python" | "bash";
  filename?: string;
  code: string;
}

const KEYWORDS =
  "auto|break|case|char|const|continue|default|do|double|else|enum|extern|float|for|goto|if|inline|int|long|register|return|short|signed|sizeof|static|struct|switch|typedef|union|unsigned|void|volatile|while|uint8_t|uint16_t|uint32_t|int8_t|int16_t|int32_t|bool|true|false|class|public|private|namespace|template|new|delete|def|import|from|as|with|None|True|False|self|lambda|pass|raise|try|except|finally|in|is|not|and|or|print|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Minimal, dependency-free syntax highlighter (comments/strings/numbers/keywords). */
function highlight(code: string): string {
  const escaped = escapeHtml(code);
  const re = new RegExp(
    `(\\/\\/[^\\n]*|#[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)` + // comments
      `|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')` + // strings
      `|(\\b0[xX][0-9a-fA-F]+\\b|\\b\\d[\\d.]*\\b)` + // numbers
      `|(\\b(?:${KEYWORDS})\\b)`, // keywords
    "g",
  );
  return escaped.replace(re, (m, comment, str, num, kw) => {
    if (comment) return `<span class="tok-c">${comment}</span>`;
    if (str) return `<span class="tok-s">${str}</span>`;
    if (num) return `<span class="tok-n">${num}</span>`;
    if (kw) return `<span class="tok-k">${kw}</span>`;
    return m;
  });
}

/** Tabbed, copyable code viewer with lightweight highlighting. */
export function CodeBlock({ samples }: { samples: CodeSample[] }) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = samples[active]!;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0d12]">
      <div className="flex items-center justify-between border-b border-white/10 bg-surface-2/60 pl-1 pr-2">
        <div className="flex min-w-0 overflow-x-auto">
          {samples.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setActive(i)}
              className={cn(
                "flex-none border-b-2 px-3 py-2 text-xs font-medium transition-colors",
                i === active
                  ? "border-accent text-white"
                  : "border-transparent text-zinc-500 hover:text-zinc-300",
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex flex-none items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-400 transition hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {current.filename && (
        <div className="border-b border-white/5 px-4 py-1 font-mono text-[11px] text-zinc-600">
          {current.filename}
        </div>
      )}
      <pre className="overflow-x-auto p-4 text-[12.5px] leading-relaxed">
        <code
          className="font-mono text-zinc-300"
          dangerouslySetInnerHTML={{ __html: highlight(current.code) }}
        />
      </pre>
    </div>
  );
}
