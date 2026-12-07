// The support page: someone arriving here may be in a bad hour, so the fastest
// way to a human (a phone line, a report) sits above the reading, and the
// sections follow underneath.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionList } from "@/components/native/SectionList";
import { inline } from "@/components/native/RichText";
import type { NativePageProps } from "@/components/native/page-types";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export function SupportPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const sections = content?.sections ?? [];
  const faq = content?.faq ?? [];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/support/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <div className="container">
          <SectionList sections={sections.filter((section) => section.id === "help-now")} />

          <div className="support-grid">
            <a className="callout" href="/contact/">
              <span className="callout-title">{t.contact.submit}</span>
              <span className="callout-line">{t.contact.messageHint}</span>
            </a>
            <a className="callout" href="/#heartnote">
              <span className="callout-title">{t.viewTool}</span>
              <span className="callout-line">{t.tool.hint}</span>
            </a>
          </div>

          <SectionList sections={sections} skip={["help-now"]} />

          {faq.length > 0 ? (
            <section className="faq" id="faq">
              <h2>{t.mainNav}</h2>
              {faq.map((entry, index) => (
                <div className="faq-item" key={index}>
                  <h3>{entry.question}</h3>
                  <p>{inline(entry.answer)}</p>
                </div>
              ))}
            </section>
          ) : null}

          <section className="closing">
            <h2>{t.backToTool}</h2>
            <a className="btn btn-primary" href="/#heartnote">
              {t.viewTool}
            </a>
          </section>
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default SupportPage;
