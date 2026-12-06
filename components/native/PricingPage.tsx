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

/* The pricing page answers one question in the first screen — what does this
   cost today — and then lays the two plans side by side as surfaces, the free
   one carrying the accent because it is the only one anybody can use today.
   The order of the sections comes from the copy: the page renders them in the
   array's order and only picks a shape by the data each one carries. */

export default function PricingPage({ route, content, config }: Props) {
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
        <header className="page-hero wrap">
          <h1 className="h1">{content.h1}</h1>
          {content.heroText ? (
            <p className="page-lede">
              <Rich text={content.heroText} />
            </p>
          ) : null}
          <p className="price-flag">
            <span className="price-flag-dot" aria-hidden="true" />
            {ui.priceOpenNote}
          </p>
          <a className="btn-primary page-cta" href="/#tool">
            {ui.start}
          </a>
        </header>

        {sections.map((s) =>
          s.items && s.items.length ? (
            <section className="section section--surface" key={s.id} id={s.id}>
              <div className="wrap">
                <h2 className="h2">{s.title}</h2>
                {s.body ? (
                  <p className="prose">
                    <Rich text={s.body} />
                  </p>
                ) : null}
                <div className="plan-grid">
                  {s.items.map((item, i) => (
                    <article className={i === 0 ? "plan-card plan-card--open" : "plan-card"} key={item.title ?? i}>
                      <h3 className="plan-name">{item.title}</h3>
                      <p className="plan-body">
                        <Rich text={item.body} />
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <section className="section" key={s.id} id={s.id}>
              <div className="wrap">
                <h2 className="h2">{s.title}</h2>
                <SectionBody section={s} />
                {s.id === "faq" && faq.length ? <FaqList faq={faq} /> : null}
              </div>
            </section>
          ),
        )}

        {faq.length && !sections.some((s) => s.id === "faq") ? (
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
      </main>
      <SiteFooter config={config} />
    </>
  );
}
