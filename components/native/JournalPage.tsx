// /journal/ — the visitor's own file of what they wrote, on this device only.
// Its first screen is the archive itself (or the honest empty state), because
// that is what the visitor came to see; the copy below explains what is kept.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { JournalTool } from "@/components/native/JournalTool";
import { inline } from "@/components/native/RichText";
import { uiStringsFor } from "@/lib/ui-strings";
import { siteConfig } from "@/lib/site-config";
import type { NativePageProps } from "@/components/native/HomePage";

export function JournalPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const sections = (content?.sections ?? []).filter((section) => section.id !== "tool");
  const faq = content?.faq ?? [];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/journal/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <section className="section tool-section" id="journal">
          <div className="container">
            <JournalTool t={t.journal} />
          </div>
        </section>

        <div className="container">
          {sections.map((section) => (
            <section className="section" id={section.id} key={section.id ?? section.title}>
              {section.title ? <h2>{section.title}</h2> : null}
              {section.body ? <p className="section-lede">{inline(section.body)}</p> : null}
              {section.items && section.items.length > 0 ? (
                <ul className="points">
                  {section.items.map((item, index) => (
                    <li key={index}>
                      {item.title ? <strong>{item.title}</strong> : null}
                      <span>{item.body ? inline(item.body) : null}</span>
                    </li>
                  ))}
                </ul>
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
                </div>
              ) : null}
            </section>
          ))}

          {faq.length > 0 ? (
            <section className="faq" id="faq">
              <h2>{t.faqTitle}</h2>
              {faq.map((entry, index) => (
                <div className="faq-item" key={index}>
                  <h3>{entry.question}</h3>
                  <p>{entry.answer ? inline(entry.answer) : null}</p>
                </div>
              ))}
            </section>
          ) : null}

          <section className="closing" id="write">
            <h2>{t.journalClosingTitle}</h2>
            <p>{t.journalClosingLede}</p>
            <a className="btn btn-primary" href="/#heartnote">
              {t.journal.writeNow}
            </a>
          </section>
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default JournalPage;
