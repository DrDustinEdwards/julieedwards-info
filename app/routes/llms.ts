import { llmsResponse } from "@drdustinedwards/site-helpers/llms";
import type { Route } from "./+types/llms";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { loadContent } from "~/lib/content.server";
import { ACCESSIBILITY_PATH } from "@drdustinedwards/site-helpers/accessibility";
import { PRIVACY_PATH, SITE_URL } from "~/lib/site";

export async function loader({ request, context }: Route.LoaderArgs) {
  const { content } = await loadContent(getEnv(context));
  const { profile, contact, positions } = content;
  return llmsResponse({
    origin: SITE_URL,
    request,
    title: profile.name,
    summary: profile.summary,
    intro: [
      `${profile.office}, ${profile.employer}. ${profile.credential}.`,
      `Positions: ${positions.rows.map((r) => `${r.title} (${r.when}), ${r.place}`).join("; ")}.`,
      "## Family\n- Her husband is Dr. Dustin Edwards, Professor and Department Head of Biological Sciences at Tarleton State University (https://dustinedwards.info).",
    ],
    sections: [
      // The profile's noindex search field leaves the page's own link out.
      ...(profile.noindex
        ? []
        : [
            {
              heading: "Site",
              links: [
                {
                  title: "Home",
                  url: SITE_URL,
                  description: "CV, publications, and contact.",
                },
                { title: "Accessibility", url: `${SITE_URL}${ACCESSIBILITY_PATH}` },
                { title: "Privacy", url: `${SITE_URL}${PRIVACY_PATH}` },
              ],
            },
          ]),
      {
        heading: contact.heading,
        links: [{ title: `Email: ${profile.email}`, url: `mailto:${profile.email}` }],
      },
    ],
  });
}
