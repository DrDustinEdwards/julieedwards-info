import { defineHead } from "@drdustinedwards/site-helpers/head";
import type { Content } from "./source";

export const SITE_URL = "https://julieedwards.info";
/** The Cloudflare Web Analytics site token for julieedwards.info: public, it is in every page's beacon tag. */
export const WEB_ANALYTICS_TOKEN = "fb696972ac464391b2b8ce3cdd70d82a";

/** The site's IndexNow key, public by the protocol's design: served as /<key>.txt and sent with each changed page. */
export const INDEXNOW_KEY = "b4b92607de2a2c1bbe46b4b6bf963d13";

/** The day the accessibility statement was last reviewed: the date it states, and its sitemap lastmod. */
export const ACCESSIBILITY_REVIEWED = "2026-12-06";

export const PRIVACY_PATH = "/privacy";
export const PRIVACY_REVIEWED = "2026-12-06";

/** The forest green of the dark theme's ground and the web manifest. */
export const BRAND_GREEN = "#15532E";

type Page = Parameters<ReturnType<typeof defineHead>>[0];

/** A page's head, under the share card every page names. Each page is its own full title, with no trail. */
export const pageHead = (profile: Content["profile"], page: Page) =>
  defineHead({
    origin: SITE_URL,
    siteName: profile.name,
    image: {
      url: "/opengraph-image.png",
      width: 1200,
      height: 630,
      alt: `${profile.name}, ${profile.office}, ${profile.employer}`,
    },
    locale: "en_US",
  })({ fullTitle: true, breadcrumbs: false, ...page });
