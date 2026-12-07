// The privacy policy: a legal page read for one answer — what leaves this
// device — so the sections sit as numbered reading blocks with their own
// anchors, and the files section comes first.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { SectionList } from "@/components/native/SectionList";
import { inline } from "@/components/native/RichText";
import type { NativePageProps } from "@/components/native/page-types";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export function PrivacyPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const sections = content?.sections ?? [];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/privacy/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <div className="container legal-layout">
          <nav className="legal-toc" aria-label={t.mainNav}>
            <ol>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="legal">
            <SectionList sections={sections} />
            <section className="closing">
              <h2>{t.backToTool}</h2>
              <a className="btn btn-outline" href="/#heartnote">
                {t.viewTool}
              </a>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default PrivacyPage;
