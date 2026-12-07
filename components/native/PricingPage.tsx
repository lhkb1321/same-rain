// The pricing page: what the site costs today — nothing — then the tiers the
// plan describes, the comparison table, and the questions people ask before
// they decide anything. Nothing here is for sale, so nothing here checks out:
// the one way on from this page is back into the writing box.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionList } from "@/components/native/SectionList";
import { inline } from "@/components/native/RichText";
import type { NativePageProps } from "@/components/native/page-types";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export function PricingPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const sections = content?.sections ?? [];
  const faq = content?.faq ?? [];
  const faqTitle = sections.find((section) => section.id === "faq")?.title ?? t.mainNav;

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/pricing/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <div className="container">
          <SectionList sections={sections.filter((section) => section.id !== "faq")} />

          {faq.length > 0 ? (
            <section className="faq" id="faq">
              <h2>{faqTitle}</h2>
              {faq.map((entry, index) => (
                <div className="faq-item" key={index}>
                  <h3>{entry.question}</h3>
                  <p>{inline(entry.answer)}</p>
                </div>
              ))}
            </section>
          ) : null}

          <section className="closing">
            <h2>{t.viewTool}</h2>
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

export default PricingPage;
