import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { FaqList, Rich, SectionBody, type Faq, type Section } from "@/components/site/Sections";
import { uiStringsFor } from "@/lib/ui-strings";
import HeartnoteTool from "./HeartnoteTool";

type Props = {
  route: { path: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
};

export default function HomePage({ route, content, config }: Props) {
  const ui = uiStringsFor(config?.language ?? "zh");
  const sections: Section[] = content.sections ?? [];
  const faq: Faq[] = content.faq ?? [];
  const heroText: string = content.heroText ?? "";

  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skip}
      </a>
      <SiteHeader config={config} path={route.path} />
      <main id="main">
        <HeartnoteTool h1={content.h1} ui={ui} />

        <section className="section intro">
          <div className="wrap">
            <p className="lede">
              <Rich text={heroText} />
            </p>
          </div>
        </section>

        {sections.map((s, i) => (
          <section
            className={i % 2 === 0 ? "section section--surface" : "section"}
            key={s.id}
            id={s.id}
          >
            <div className="wrap">
              <h2 className="h2">{s.title}</h2>
              <SectionBody section={s} />
              {s.id === "faq" && faq.length ? <FaqList faq={faq} /> : null}
            </div>
          </section>
        ))}

        <section className="section closing">
          <div className="wrap">
            <p className="closing-line">{ui.closingLine}</p>
            <a className="btn-primary closing-action" href="#tool">
              {ui.start}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
