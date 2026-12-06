import type { ReactNode } from "react";

export type SectionItem = { title?: string; body: string };
export type Section = {
  id: string;
  title: string;
  body?: string;
  items?: SectionItem[];
  steps?: SectionItem[];
  table?: {
    caption?: string;
    columns: string[];
    rows: { cells: string[] }[];
    lastCheckedAt?: string;
  };
  image?: string;
};

export type Faq = { question: string; answer: string };

const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Approved copy carries [links](/path/) inline; render them as links. */
export function Rich({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  LINK.lastIndex = 0;
  while ((m = LINK.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const href = m[2];
    const external = /^https?:/.test(href);
    parts.push(
      <a
        key={`${m.index}-${href}`}
        href={href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="inline-link"
      >
        {m[1]}
      </a>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** An ISO stamp is kept in dateTime; a visitor reads a plain date. */
function humanDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getUTCFullYear()} 年 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
}

const NUMERIC = /^[\d.,%¥$]+$/;

function Table({ table }: { table: NonNullable<Section["table"]> }) {
  return (
    <figure className="table-figure">
      {table.caption ? <figcaption className="table-caption">{table.caption}</figcaption> : null}
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.cells[0]}>
                <th scope="row">{r.cells[0]}</th>
                {r.cells.slice(1).map((c, i) => (
                  <td key={`${r.cells[0]}-${i}`} className={NUMERIC.test(c) ? "num" : undefined}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <p className="table-note">
          这张表的状态核对于 <time dateTime={table.lastCheckedAt}>{humanDate(table.lastCheckedAt)}</time>。
        </p>
      ) : null}
    </figure>
  );
}

/** One section of a content page: a heading, its prose, and its own shape. */
export function SectionBody({ section }: { section: Section }) {
  return (
    <>
      {section.body ? (
        <p className="prose">
          <Rich text={section.body} />
        </p>
      ) : null}
      {section.steps ? (
        <ol className="steps">
          {section.steps.map((s, i) => (
            <li className="step" key={s.title ?? i}>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-body">
                <Rich text={s.body} />
              </p>
            </li>
          ))}
        </ol>
      ) : null}
      {section.items ? (
        <ul className="points">
          {section.items.map((it, i) => (
            <li className="point" key={it.title ?? i}>
              {it.title ? <h3 className="point-title">{it.title}</h3> : null}
              <p className="point-body">
                <Rich text={it.body} />
              </p>
            </li>
          ))}
        </ul>
      ) : null}
      {section.table ? <Table table={section.table} /> : null}
    </>
  );
}

export function FaqList({ faq }: { faq: Faq[] }) {
  return (
    <div className="faq">
      {faq.map((f) => (
        <details className="faq-item" key={f.question}>
          <summary className="faq-q">{f.question}</summary>
          <p className="faq-a">
            <Rich text={f.answer} />
          </p>
        </details>
      ))}
    </div>
  );
}
