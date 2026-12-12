import { useRouteLoaderData } from "react-router";
import { rootLoaderData } from "@drdustinedwards/site-helpers/head";
import { privacyPolicy } from "@drdustinedwards/site-helpers/privacy";
import { publicPageHeaders } from "@dustinedwards/site-runtime/edge-cache";
import { LegalDoc } from "capsomer/react/legal-doc";
import type { Route } from "./+types/privacy";
import type { loader as rootLoader } from "~/root";
import { pageHead, PRIVACY_PATH, PRIVACY_REVIEWED } from "~/lib/site";

// The network's one privacy page (Prelum's privacyPolicy) with this site's facts. Not her copy, so it is not in D1.
// Noindex and out of the sitemap: a short notice, not a page to search for (Google called it a soft 404).

export const headers = () => publicPageHeaders();

export const meta: Route.MetaFunction = ({ matches }) => {
  const root = rootLoaderData<Awaited<ReturnType<typeof rootLoader>>>(matches);
  if (!root) return [{ title: "Privacy" }];
  const { profile } = root.content;
  return pageHead(profile, {
    path: PRIVACY_PATH,
    title: `Privacy | ${profile.name}`,
    description: "What this site stores and sends.",
    noindex: true,
  });
};

export default function Privacy() {
  const data = useRouteLoaderData<typeof rootLoader>("root");
  if (!data) return null;
  const { email } = data.content.profile;
  const policy = privacyPolicy({
    site: "Julie Edwards's site",
    host: "julieedwards.info",
    email,
    updated: PRIVACY_REVIEWED,
    // wrangler.jsonc: logs on, traces off.
    traces: 0,
    features: [
      {
        id: "email",
        title: "Email",
        blocks: [
          `If you write to ${email}, Cloudflare Email Routing forwards your message to Julie's own mailbox. The site does not store it.`,
        ],
      },
    ],
    storage: [
      {
        name: "cap-theme",
        kind: "local storage",
        does: "remembers your light or dark choice and never leaves your device",
        lasts: "until you clear your browser's data",
      },
    ],
    // The site has no form, no account and no way to leave a message on it.
    children: false,
  });
  return (
    <section className="cap-page privacy-page">
      <LegalDoc title={policy.title} updated={policy.updated} sections={policy.sections} />
    </section>
  );
}
