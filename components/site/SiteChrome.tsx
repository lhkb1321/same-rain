"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

/* The site's chrome: one short header with the mark, the nav and the one way in,
   and a footer that carries the groups, the crisis line and the smallprint.
   Every top-level page is reachable from here. */

type NavLink = { label: string; href: string };

export type SiteChromeConfig = {
  nav?: NavLink[];
  footerGroups?: { title: string; links: NavLink[] }[];
  footerNote?: string;
  contentUpdatedAt?: string;
  brandLogo?: string;
  brandName?: string;
};

function formatUpdated(iso: string): string {
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${Number(parts[0])}年${Number(parts[1])}月${Number(parts[2])}日`;
}

function isCurrent(href: string, path: string): boolean {
  const clean = href.replace(/\/$/, "") || "/";
  const here = (path || "/").replace(/\/$/, "") || "/";
  return clean === here;
}

export function SiteHeader({
  config,
  path,
  currentPath,
}: {
  config: SiteChromeConfig;
  path?: string;
  currentPath?: string;
}) {
  const [open, setOpen] = useState(false);
  const nav = config.nav ?? [];
  // The router's own path is the source of truth for aria-current, so a page
  // that forgets to pass one still marks the right link as the current page.
  const here = usePathname() || currentPath || path || "/";

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="/" aria-label={`${config.brandName ?? "Same Rain"} 首页`}>
          {config.brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="brand-mark" src={config.brandLogo} alt="" width={28} height={28} />
          ) : null}
          <span>{config.brandName ?? "Same Rain"}</span>
        </a>

        <nav className="nav" aria-label="主导航">
          {nav.map((item) => (
            <a key={item.href} href={item.href} aria-current={isCurrent(item.href, here) ? "page" : undefined}>
              {item.label}
            </a>
          ))}
        </nav>

        <a className="header-cta" href="/#tool">
          写一句心事
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="phone-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
          {open ? "收起" : "目录"}
        </button>
      </div>

      {open ? (
        <div className="wrap" id="phone-menu">
          <nav className="phone-menu" aria-label="手机导航">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href, here) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <a href="/#tool" onClick={() => setOpen(false)}>
              写一句心事
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteChromeConfig }) {
  const groups = config.footerGroups ?? [];

  return (
    <footer className="site-footer" id="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <p className="footer-brand">{config.brandName ?? "Same Rain"}</p>
            <p className="small" style={{ maxWidth: "34ch" }}>
              写一句心事，拿回一句更准的话、一个情绪命名、一张意象卡，和三位处境相近的人。全部在你的设备上完成。
            </p>
          </div>
          {groups.map((group) => (
            <div className="footer-col" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={`${group.title}-${link.href}-${link.label}`}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="footer-crisis">
          <strong>如果你此刻有伤害自己的想法，</strong>请先联系身边可信任的人、当地急救电话或心理援助热线；这里不是危机求助热线，一个程序也接不住这些。
          世界卫生组织把自杀列为需要多部门共同应对的公共卫生问题（
          <a href="https://www.who.int/zh/news-room/fact-sheets/detail/suicide" rel="noopener">
            世卫组织自杀实况报道
          </a>
          ）。
        </p>

        <p className="footer-note">{config.footerNote}</p>
        <p className="footer-note footer-updated">
          内容最后更新：
          <time dateTime={config.contentUpdatedAt ?? "2026-12-06"}>
            {formatUpdated(config.contentUpdatedAt ?? "2026-12-06")}
          </time>
        </p>
      </div>
    </footer>
  );
}
