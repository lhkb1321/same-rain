"use client";

// The home page: the comp's first screen — the sentence goes in on the left,
// the window it becomes stands on the right — then the sections the copy
// carries, in their own order, ending back at the writing box.

import { useEffect, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { languagesFor } from "@/lib/ui-strings";
import { HeartnoteTool } from "@/components/native/HeartnoteTool";
import type { ToolState } from "@/components/native/HeartnoteTool";
import { inline } from "@/components/native/RichText";
import { trackEntranceOnce } from "@/lib/site-events";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";

type Item = { title?: string; body?: string };
type Step = { title?: string; body?: string };
type Row = { cells?: string[]; status?: string; recordKey?: string };
type Table = {
  caption?: string;
  columns?: string[];
  rows?: Row[];
  lastCheckedAt?: string;
};
type Section = {
  id?: string;
  title?: string;
  body?: string;
  items?: Item[];
  steps?: Step[];
  table?: Table;
  image?: { src?: string; alt?: string; credit?: string; sourceUrl?: string };
};
type Faq = { question?: string; answer?: string };
type Cta = { label?: string; href?: string; primary?: boolean };

export type NativePageProps = {
  route?: { path?: string };
  content?: {
    title?: string;
    h1?: string;
    heroText?: string;
    ctas?: Cta[];
    sections?: Section[];
    faq?: Faq[];
  };
  config?: { language?: string };
};

function SectionBlock({ section, checkDate }: { section: Section; checkDate: string }) {
  return (
    <section className="section" id={section.id}>
      {section.title ? <h2>{section.title}</h2> : null}
      {section.body ? <p className="section-lede">{inline(section.body)}</p> : null}

      {section.items && section.items.length > 0 ? (
        <ul className="points">
          {section.items.map((item, index) => (
            <li key={index}>
              {item.title ? <strong>{item.title}</strong> : null}
              {item.body ? <span>{inline(item.body)}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {section.steps && section.steps.length > 0 ? (
        <ol className="steps">
          {section.steps.map((step, index) => (
            <li key={index}>
              {step.title ? <strong>{step.title}</strong> : null}
              {step.body ? <span>{inline(step.body)}</span> : null}
            </li>
          ))}
        </ol>
      ) : null}

      {section.table && section.table.columns && section.table.rows ? (
        <div className="table-wrap">
          <table>
            {section.table.caption ? <caption>{section.table.caption}</caption> : null}
            <thead>
              <tr>
                {section.table.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, index) => (
                <tr key={index}>
                  {(row.cells ?? []).map((cell, cellIndex) => (
                    <td key={cellIndex}>{inline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {section.table.lastCheckedAt ? (
            <p className="table-notes">
              {checkDate}{" "}
              <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time>
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function FaqBlock({ entries, title }: { entries: Faq[]; title: string }) {
  if (entries.length === 0) return null;
  return (
    <section className="faq" id="faq">
      <h2>{title}</h2>
      {entries.map((entry, index) => (
        <div className="faq-item" key={index}>
          <h3>{entry.question}</h3>
          <p>{entry.answer ? inline(entry.answer) : null}</p>
        </div>
      ))}
    </section>
  );
}

export function HomePage({ content, config }: NativePageProps) {
  // The tool reports its own status so the declared surface reports it too.
  const [responseState, setResponseState] = useState<ToolState>("idle");
  // The first-screen page view: reported once per visit, marked as the entrance.
  useEffect(() => {
    trackEntranceOnce();
  }, []);
  // The page is English (the site's default); a visitor who wants the tool's
  // own words in 中文, 日本語 or 한국어 arrives from the language links as
  // /?note-lang=ja and the box, its example and its labels are in that language.
  // Read after mount so the static HTML stays the English page.
  const [noteLang, setNoteLang] = useState<string | null>(null);
  useEffect(() => {
    const picked = new URLSearchParams(window.location.search).get("note-lang");
    if (picked) setNoteLang(picked);
  }, []);
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(noteLang ?? language);
  const sections = content?.sections ?? [];
  const faq = content?.faq ?? [];
  const toolSection = sections.find((section) => section.id === "tool");
  const otherLanguages = languagesFor(language);
  const rest = sections.filter((section) => section.id !== "tool" && section.id !== "faq");

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/" language={language} />
      <main id="main">
        <div className="container page-head home-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <section className="section tool-section" id="tool" aria-labelledby="tool-title">
          <div className="container">
            {toolSection?.title ? (
              <h2 id="tool-title" className="sr-only">
                {toolSection.title}
              </h2>
            ) : null}
            <div
              data-capability="heartnote-response"
              data-operation="tool-spec"
              data-state={responseState === "idle" ? "ready" : responseState}
              aria-busy={responseState === "working" ? true : undefined}
              // The three tools the plan declares are the three faces of this
              // one flow, so they are declared on their own containers here: the
              // picture is the window's column and the sourced notes are the
              // matches block inside it (see HeartnoteTool).
            >
              <HeartnoteTool t={t.tool} onStateChange={setResponseState} />
            </div>
          </div>
        </section>

        <div className="container">
          {rest.map((section) => (
            <SectionBlock key={section.id ?? section.title} section={section} checkDate={t.checkDate} />
          ))}
          <FaqBlock entries={faq} title={t.faqTitle} />
          <section className="closing" id="write">
            <h2>{t.homeClosingTitle}</h2>
            <p>{t.homeClosingLede}</p>
            <p className="closing-actions">
              <a className="btn btn-primary" href="#tool">
                {t.viewTool}
              </a>
            </p>
            {otherLanguages.length > 0 ? (
              <p className="closing-languages" data-languages>
                {t.otherLanguagesLabel}{" "}
                {otherLanguages.map((entry, index) => (
                  <span key={entry.href}>
                    {index > 0 ? " · " : null}
                    <a href={entry.href} lang={entry.lang} hrefLang={entry.lang}>
                      {entry.label}
                    </a>
                  </span>
                ))}
              </p>
            ) : null}
          </section>
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default HomePage;
