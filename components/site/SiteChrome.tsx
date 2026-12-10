"use client";

// Same Rain's chrome: the header and the footer every page renders.
//
// The header is the site's quietest element — the brand mark, the places a
// visitor goes, and one way back into the writing box. The footer holds the
// small print, the disclaimer and every page the site publishes.
//
// Both paint from the site config they are handed, and the route they name as
// current comes from usePathname(), so a page never has to remember to pass it.

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { siteConfig, type SiteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

export type ChromeProps = {
  /** The site's own config: the brand, the nav strip and the footer groups. */
  config: SiteConfig;
  /** The route to mark as current; defaults to the router's own pathname. */
  currentPath?: string;
  language?: string;
};

function isCurrent(href: string, path: string): boolean {
  const normal = (value: string) => (value.endsWith("/") ? value : `${value}/`);
  return normal(href) === normal(path);
}

export function SiteHeader({ config, currentPath, language }: {
  /** The site's own config: the brand, the nav strip and the footer groups. */
  config: SiteConfig;
  /** The route to mark as current; defaults to the router's own pathname. */
  currentPath?: string;
  language?: string;
}) {
  const pathname = usePathname();
  const here = currentPath ?? pathname ?? "/";
  const t = uiStringsFor(language ?? config.language ?? siteConfig.language);
  const brandName = config.brandName || siteConfig.brandName || "Same Rain";
  const hasCta = (config.nav ?? []).length > 0;
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the phone menu on a route change and on Escape, so it never stays
  // open over the page it just moved to.
  useEffect(() => {
    setMenuOpen(false);
  }, [here]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="/" aria-label={t.homeLink}>
            {config.brandLogo ? (
              <img className="brand-logo" src={config.brandLogo} alt="" width={28} height={28} />
            ) : null}
            <span className="brand-name">{brandName}</span>
          </a>

          <nav className="sr-nav" aria-label={t.mainNav}>
            {(config.nav ?? []).map((item) => (
              <a
                className="nav-link"
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href, here) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {hasCta ? (
            <a className="btn btn-primary header-cta sr-header-end" href="/#tool">
              {t.viewTool}
            </a>
          ) : null}

          <button
            type="button"
            className="sr-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="sr-phone-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="menu-bars" aria-hidden="true">
              <i />
              <i />
            </span>
            <span className="menu-word">{t.menu}</span>
          </button>
        </div>

        <div className="container">
          <nav
            id="sr-phone-menu"
            className="sr-phone-panel"
            aria-label={t.mainNav}
            hidden={!menuOpen}
          >
            {(config.nav ?? []).map((item) => (
              <a
                className="menu-link"
                key={item.href}
                href={item.href}
                aria-current={isCurrent(item.href, here) ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
            {(config.footerGroups ?? []).flatMap((group) =>
              group.links
                .filter((link) => !(config.nav ?? []).some((item) => item.href === link.href))
                .map((link) => (
                  <a
                    className="menu-link menu-link-quiet"
                    key={`${group.title}-${link.href}`}
                    href={link.href}
                    aria-current={isCurrent(link.href, here) ? "page" : undefined}
                  >
                    {link.label}
                  </a>
                )),
            )}
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config, language }: ChromeProps) {
  const t = uiStringsFor(language ?? config.language ?? siteConfig.language);
  const brandName = config.brandName || siteConfig.brandName || "Same Rain";
  const year = 2026;

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <a className="brand" href="/" aria-label={t.homeLink}>
            {config.brandLogo ? (
              <img className="brand-logo" src={config.brandLogo} alt="" width={26} height={26} />
            ) : null}
            <span className="brand-name">{brandName}</span>
          </a>
          <p className="footer-note">{config.footerNote}</p>
        </div>

        <div className="footer-groups">
          {(config.footerGroups ?? []).map((group) => (
            <div className="footer-group" key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="container footer-meta">
        <span>
          © {year} {brandName}
        </span>
        <a className="footer-built" href="https://shipsite.ai" rel="noopener">
          Built with ShipSite
        </a>
      </div>
    </footer>
  );
}

export type ChromeShellProps = { children: ReactNode; path?: string; language?: string };
