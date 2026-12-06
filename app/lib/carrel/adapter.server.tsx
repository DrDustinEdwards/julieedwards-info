// The site's side of Carrel's contract (@dustinedwards/site-api). No renderVersion: the page is drawn from sections,
// not stored HTML.
import { renderToReadableStream } from "react-dom/server";
import { previewDocument, RefusedError, type SiteAdapter } from "@dustinedwards/site-api";
import { escapeHtml } from "@dustinedwards/site-runtime/html";
import { notFoundReport } from "@dustinedwards/site-runtime/not-found";
import { SiteChrome } from "~/components/Chrome";
import { HomeSections } from "~/components/Sections";
import { libraryPhotos, loadContent } from "~/lib/content.server";
import { isSectionId, parseSection, SECTION_IDS, SECTIONS, type Content } from "~/lib/source";
import { carrelMediaAdapter } from "./media-adapter.server";
import { carrelSections, parsed } from "./sections.server";

/** The page's own document attributes, so the stylesheet draws the preview as it draws the page (root.tsx). */
const ATTRIBUTES = {
  "data-theme": "light",
  "data-family": "forest",
  "data-cap-site": "julieedwards",
};

export function createCarrelAdapter(
  env: Env,
  options: { origin: string; stylesheets: string[] },
  log: (entry: Record<string, unknown>) => void = console.log,
): SiteAdapter {
  const page = (title: string, body: string) =>
    previewDocument({
      title,
      body,
      stylesheets: options.stylesheets,
      origin: options.origin,
      attributes: ATTRIBUTES,
    });

  return {
    site: { id: "julieedwards", name: "Julie Edwards", origin: options.origin },

    ...carrelSections(env, log),

    media: carrelMediaAdapter(env),

    insight: { notFound: (options) => notFoundReport(env.DB, options) },

    // The home page with this source in place of its section's published one.
    preview: {
      async render({ id, source }) {
        if (id && !isSectionId(id)) throw new RefusedError("This page has no such section.");
        const target =
          id && isSectionId(id)
            ? id
            : SECTION_IDS.find((s) => {
                try {
                  parseSection(s, source);
                  return true;
                } catch {
                  return false;
                }
              });
        if (!target) {
          if (id) throw new RefusedError("The source does not fit any section of this page.");
          return page(
            "Preview",
            `<main><p>This text fits no section of the page, so it is shown as written.</p><pre>${escapeHtml(source)}</pre></main>`,
          );
        }
        const { content } = await loadContent(env);
        const next: Content = { ...content, [target]: parsed(target, source) };
        // Library pictures by their full address on this site, since the preview is shown on Carrel's origin.
        const photos = await libraryPhotos(env, next, options.origin);
        const stream = await renderToReadableStream(
          <SiteChrome content={next}>
            <HomeSections content={next} photos={photos} />
          </SiteChrome>,
        );
        await stream.allReady;
        return page(SECTIONS[target].title, await new Response(stream).text());
      },
    },
  };
}
