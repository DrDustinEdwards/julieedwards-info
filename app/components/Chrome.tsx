// The header and footer every page shares, as the route and Carrel's preview draw them. Server-rendered only:
// app/site.ts wires the header's sheet and theme button.
import { Icon, iconChevronRight } from "capsomer/react/icons";
import { SiteHeader } from "capsomer/react/site-header";
import { copyright } from "capsomer/behavior/family-footer";
import { useState, type ReactNode } from "react";
import type { Content } from "~/lib/source";
import { THEME_KEY } from "~/lib/theme";
import { AppleMark } from "./AppleMark";

/** Capsomer's trailing arrow: the julieedwards site setting hides it until the pointer or focus arrives. */
export const Arrow = () => <Icon d={iconChevronRight} className="cap-arrow" />;

/** `base` is "/" off the home page, so the section anchors and the wordmark lead back to it. */
export function SiteChrome({
  content,
  base = "",
  children,
}: {
  content: Content;
  base?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Header name={content.profile.name} nav={content.site.nav} base={base} />
      <main id="main">{children}</main>
      <Footer name={content.profile.name} site={content.site} />
    </>
  );
}

function Header({ name, nav, base }: { name: string; nav: Content["site"]["nav"]; base: string }) {
  const sections = nav.map((l) => ({
    id: l.href,
    label: l.label,
    href: l.href.startsWith("#") ? base + l.href : l.href,
  }));
  return (
    <SiteHeader
      hydrate={false}
      logo={{
        href: `${base}#top`,
        label: name,
        className: "je-wordmark",
        mark: <AppleMark className="je-wordmark-mark" />,
      }}
      links="right"
      translucent
      sections={sections}
      navLabel="Site"
      themePrefKey={THEME_KEY}
      sheetTitle={name}
      sheetLinksLabel={null}
      sheetIcons="auto"
      skipTo="#main"
    />
  );
}

function Footer({ name, site }: { name: string; site: Content["site"] }) {
  // Read once, in a lazy initializer, so the render itself stays pure (react/purity).
  const [line] = useState(() => copyright(name));
  return (
    <footer className="cap-site-footer">
      <div className="cap-page cap-spread footer-inner" data-align="center" data-gap="6">
        <p className="cap-site-footer-note footer-note">
          {line}
          {site.analyticsNote && (
            <>
              <br />
              {site.analyticsNote}
            </>
          )}
        </p>
        <nav className="cap-site-footer-links footer-links" data-links="quiet" aria-label="Footer">
          {site.resourceLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
              <Arrow />
            </a>
          ))}
          <a href="/accessibility">Accessibility</a>
          <a href="/privacy">Privacy</a>
        </nav>
      </div>
    </footer>
  );
}
