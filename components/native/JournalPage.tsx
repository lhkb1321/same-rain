import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import JournalEntries from "@/components/site/JournalEntries";
import { FaqList, Rich, SectionBody, type Faq, type Section } from "@/components/site/Sections";
import { uiStringsFor } from "@/lib/ui-strings";

type Props = {
  route: { path: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
};

/* The journal page is a ledger: the records themselves come first, dated and
   newest-first, because that is what the visitor opened the page to read. The
   copy that explains the record and its deletion follows under it. */

export default function JournalPage({ route, content, config }: Props) {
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
        <header className="page-hero wrap journal-hero">
          <h1 className="h1">{content.h1}</h1>
          {content.heroText ? (
            <p className="page-lede">
              <Rich text={content.heroText} />
            </p>
          ) : null}
        </header>

        <div className="wrap">
          <JournalEntries ui={ui} />
        </div>

        {sections.map((s, i) => (
          <section
            className={i % 2 === 0 ? "section section--surface" : "section"}
            key={s.id}
            id={s.id}
          >
            <div className="wrap">
              <h2 className="h2">{s.title}</h2>
              <SectionBody section={s} />
            </div>
          </section>
        ))}

        {faq.length ? (
          <section className="section" id="faq">
            <div className="wrap">
              <h2 className="h2">{ui.faqTitle}</h2>
              <FaqList faq={faq} />
            </div>
          </section>
        ) : null}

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
