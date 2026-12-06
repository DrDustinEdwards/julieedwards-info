import { llmsResponse } from "@drdustinedwards/site-helpers/llms";
import type { Route } from "./+types/llms";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { loadContent } from "~/lib/content.server";
import { SITE_URL } from "~/lib/site";

export async function loader({ request, context }: Route.LoaderArgs) {
  const { content } = await loadContent(getEnv(context));
  const { profile, about, contact } = content;
  // Carrel may save an About Me with no paragraphs; the intro then holds only the family line.
  const lastAbout = about.paragraphs.at(-1);
  return llmsResponse({
    origin: SITE_URL,
    request,
    title: profile.name,
    summary: profile.summary,
    intro: [
      ...(lastAbout ? [lastAbout] : []),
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
                  description: "Bio, priorities, experience, and contact.",
                },
              ],
            },
          ]),
      {
        heading: profile.district.name,
        links: [
          {
            title: profile.district.name,
            url: profile.district.url,
            description: "Official district website.",
          },
          ...contact.boardLinks.map((l) => ({ title: l.label, url: l.href })),
        ],
      },
      {
        heading: contact.heading,
        links: [{ title: `Email: ${profile.email}`, url: `mailto:${profile.email}` }],
      },
    ],
  });
}
