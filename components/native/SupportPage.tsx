import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import ContactForm from "@/components/site/ContactForm";
import { FaqList, Rich, SectionBody, type Faq, type Section } from "@/components/site/Sections";
import { uiStringsFor } from "@/lib/ui-strings";

type Props = {
  route: { path: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
};

/* Support is the page a visitor reaches with something wrong. The form is the
   tool, so it sits beside the headline at the top; the reference material —
   what to write, how fast, what this cannot help with — follows in the copy's
   own order. */

export default function SupportPage({ route, content, config }: Props) {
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
        <header className="page-hero wrap support-hero">
          <div className="support-copy">
            <h1 className="h1">{content.h1}</h1>
            {content.heroText ? (
              <p className="page-lede">
                <Rich text={content.heroText} />
              </p>
            ) : null}
            {(content.ctas ?? []).map((c: { label: string; href: string; primary?: boolean }) => (
              <a className={c.primary ? "btn-primary" : "link-quiet"} href={c.href} key={c.href}>
                {c.label}
              </a>
            ))}
          </div>
          <div className="support-form" id="write-to-us">
            <h2 className="h3">{ui.supportFormTitle}</h2>
            <ContactForm ui={ui} />
          </div>
        </header>

        {sections.map((s, i) => (
          <section
            className={i % 2 === 1 ? "section section--surface" : "section"}
            key={s.id}
            id={s.id}
          >
            <div className="wrap support-section">
              <h2 className="h2">{s.title}</h2>
              <div className="support-section-body">
                <SectionBody section={s} />
              </div>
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
