// The terms: what the site is and is not, in the order a person checks it —
// the non-medical disclaimer first, then what you may do, then what changes.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionList } from "@/components/native/SectionList";
import { inline } from "@/components/native/RichText";
import type { NativePageProps } from "@/components/native/page-types";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export function TermsPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const sections = content?.sections ?? [];
  const faq = content?.faq ?? [];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/terms/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <div className="container legal">
          <SectionList sections={sections} />

          {faq.length > 0 ? (
            <section className="faq" id="faq">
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
            <a className="btn btn-outline" href="/#heartnote">
              {t.viewTool}
            </a>
          </section>
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default TermsPage;
