// Renders the sections of one page from content/<page>.json, in the array's
// order, so the owner can reorder them from the Studio. A page passes the ids
// it composes itself (the tool) and everything else renders here.

import { inline } from "@/components/native/RichText";
import type { PageSection } from "@/components/native/page-types";

function Checked({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <p className="table-notes">
      <time dateTime={value}>{value}</time>
    </p>
  );
}

function Table({ table }: { table: NonNullable<PageSection["table"]> }) {
  const columns = table.columns ?? [];
  const rows = table.rows ?? [];
  return (
    <>
      <div className="table-wrap">
        <table>
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {(row.cells ?? []).map((cell, cellIndex) => (
                  <td key={cellIndex}>{inline(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Checked value={table.lastCheckedAt} />
    </>
  );
}

function Items({ items, ordered }: { items: NonNullable<PageSection["items"]>; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";
  return (
    <List className={ordered ? "steps" : "points"}>
      {items.map((item, index) => (
        <li key={index}>
          {item.title ? <h3>{item.title}</h3> : null}
          {item.body ? <p>{inline(item.body)}</p> : null}
        </li>
      ))}
    </List>
  );
}

export function SectionList({ sections, skip = [] }: { sections?: PageSection[]; skip?: string[] }) {
  const list = (sections ?? []).filter((section) => !skip.includes(section.id ?? ""));
  return (
    <>
      {list.map((section, index) => (
        <section className="section" id={section.id} key={section.id ?? `s${index}`}>
          <div className="section-head">
            {section.title ? <h2>{section.title}</h2> : null}
          </div>
          {section.body ? <p className="section-lede">{inline(section.body)}</p> : null}
          {section.image?.src ? (
            <figure className="figure">
              <img
                src={section.image.src}
                alt={section.image.alt ?? ""}
                width={section.image.width}
                height={section.image.height}
                loading="lazy"
              />
              {section.image.credit ? (
                <figcaption>
                  {section.image.sourceUrl ? (
                    <a href={section.image.sourceUrl} rel="noopener noreferrer" target="_blank">
                      {section.image.credit}
                    </a>
                  ) : (
                    section.image.credit
                  )}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
          {section.items && section.items.length > 0 ? <Items items={section.items} /> : null}
          {section.steps && section.steps.length > 0 ? <Items items={section.steps} ordered /> : null}
          {section.table && (section.table.columns?.length ?? 0) > 0 ? <Table table={section.table} /> : null}
          <Checked value={section.lastCheckedAt} />
        </section>
      ))}
    </>
  );
}

export default SectionList;
