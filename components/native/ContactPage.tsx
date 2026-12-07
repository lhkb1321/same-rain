// The contact page: the message form is the page's one job, so it stands on the
// first screen beside what to write and what happens to it.

import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/native/ContactForm";
import { SectionList } from "@/components/native/SectionList";
import { inline } from "@/components/native/RichText";
import type { NativePageProps } from "@/components/native/page-types";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export function ContactPage({ content, config }: NativePageProps) {
  const language = config?.language ?? siteConfig.language;
  const t = uiStringsFor(language);
  const intro = content?.sections ?? [];

  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/contact/" language={language} />
      <main id="main">
        <div className="container page-head">
          <h1>{content?.h1}</h1>
          {content?.heroText ? <p className="lede">{inline(content.heroText)}</p> : null}
        </div>

        <section className="section" id="write-to-us" aria-labelledby="write-to-us-title">
          <div className="container contact-grid">
            <div className="contact-aside">
              <h2 id="write-to-us-title">{t.contact.submit}</h2>
              <p className="section-lede">{t.contact.messageHint}</p>
              <p className="hint">{t.contact.emailHint}</p>
            </div>
            <div className="contact-main">
              <ContactForm t={t.contact} />
            </div>
          </div>
        </section>

        <div className="container">
          <SectionList sections={intro} />
        </div>
      </main>
      <SiteFooter config={siteConfig} language={language} />
    </>
  );
}

export default ContactPage;
