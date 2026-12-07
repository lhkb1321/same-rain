// Inline copy rendering: the approved copy in content/*.json keeps a few
// markdown links and bold runs; they become real links and <strong> here, and
// nothing else is interpreted.

import type { ReactNode } from "react";

const TOKEN = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let match: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((match = TOKEN.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    if (match[1] && match[2]) {
      const external = /^https?:/i.test(match[2]);
      out.push(
        <a
          key={`${match.index}-link`}
          href={match[2]}
          {...(external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
        >
          {match[1]}
        </a>,
      );
    } else if (match[3]) {
      out.push(<strong key={`${match.index}-b`}>{match[3]}</strong>);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** A body of copy, split into paragraphs on blank lines. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = text.split(/\n{2,}/).filter((block) => block.trim().length > 0);
  return (
    <>
      {blocks.map((block, index) => (
        <p className={className} key={index}>
          {inline(block.trim())}
        </p>
      ))}
    </>
  );
}
