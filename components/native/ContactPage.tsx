import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import ContactForm from "@/components/site/ContactForm";
import { Rich, SectionBody, type Section } from "@/components/site/Sections";
import { uiStringsFor } from "@/lib/ui-strings";

type Props = {
  route: { path: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
};

/* Contact is a single narrow column: one headline, one sentence, the form, and
   then what a reply looks like. A visitor here has already used the tool, so
   nothing stands between the headline and the first field. */

export default function ContactPage({ route, content, config }: Props) {
  const ui = uiStringsFor(config?.language ?? "zh");
  const sections: Section[] = content.sections ?? [];

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skip}
      </a>
      <SiteHeader config={config} path={route.path} />
      <main id="main">
        <article className="page-article">
        <header className="page-hero wrap contact-hero">
          <h1 className="h1">{content.h1}</h1>
          {content.heroText ? (
            <p className="page-lede">
              <Rich text={content.heroText} />
            </p>
          ) : null}
          <ContactForm ui={ui} />
          {(content.ctas ?? []).map((c: { label: string; href: string; primary?: boolean }) => (
            <p className="contact-return" key={c.href}>
              <a className={c.primary ? "btn-secondary" : "link-quiet"} href={c.href}>
                {c.label}
              </a>
            </p>
          ))}
        </header>

        <div className="section section--surface">
          <div className="wrap contact-below">
            {sections.map((s) => (
              <section className="contact-block" key={s.id} id={s.id}>
                <h2 className="h3">{s.title}</h2>
                <SectionBody section={s} />
              </section>
            ))}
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
