import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqList, Rich, SectionBody, type Faq, type Section } from "@/components/site/Sections";
import { uiStringsFor } from "@/lib/ui-strings";

type Props = {
  route: { path: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
};

/* The two documents — privacy policy and terms — are one kind of page: a long
   text someone comes to look one thing up in. So they share one shape, built
   for looking things up: the sections listed at the left as the page's own
   contents, the text at the right at a reading measure, and a way back to the
   tool at the end. */

export default function LegalPage({ route, content, config }: Props) {
  const ui = uiStringsFor(config?.language ?? "zh");
  const sections: Section[] = content.sections ?? [];
  const faq: Faq[] = content.faq ?? [];

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skip}
      </a>
      <SiteHeader config={config} path={route.path} />
      <main id="main">
        <article className="page-article">
        <header className="page-hero wrap">
          <h1 className="h1">{content.h1}</h1>
          {content.heroText ? (
            <p className="page-lede">
              <Rich text={content.heroText} />
            </p>
          ) : null}
        </header>

        <div className="wrap doc-layout">
          <nav className="doc-toc" aria-label={ui.onThisPage}>
            <p className="doc-toc-title">{ui.onThisPage}</p>
            <ol>
              {sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
              {faq.length ? (
                <li>
                  <a href="#faq">{ui.faqTitle}</a>
                </li>
              ) : null}
            </ol>
          </nav>

          <div className="doc-body">
            {sections.map((s) => (
              <section className="doc-section" key={s.id} id={s.id}>
                <h2 className="h2">{s.title}</h2>
                <SectionBody section={s} />
              </section>
            ))}

            {faq.length ? (
              <section className="doc-section" id="faq">
                <h2 className="h2">{ui.faqTitle}</h2>
                <FaqList faq={faq} />
              </section>
            ) : null}

            <p className="doc-updated">
              {ui.docUpdated} <time dateTime={config?.lastModified ?? "2026-12-06"}>2026-12-06</time>
            </p>
          </div>
        </div>

        <section className="section closing">
          <div className="wrap closing-inner">
            <p className="closing-line">{ui.closingLine}</p>
            <a className="btn-primary" href="/#tool">
              {ui.start}
            </a>
          </div>
        </section>
              </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
