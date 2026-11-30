import { useRouteLoaderData } from "react-router";
import {
  accessibilityStatement,
  ACCESSIBILITY_PATH,
} from "@drdustinedwards/site-helpers/accessibility";
import { markup } from "capsomer/behavior/trusted-html";
import { rootLoaderData } from "@drdustinedwards/site-helpers/head";
import { publicPageHeaders } from "@dustinedwards/site-runtime/edge-cache";
import type { Route } from "./+types/accessibility";
import type { loader as rootLoader } from "~/root";
import { ACCESSIBILITY_REVIEWED, pageHead } from "~/lib/site";

// The network's shared statement (Prelum) with this site's facts. Not her copy, so it is not in D1.

export const headers = () => publicPageHeaders();

function statementFor(profile: { name: string; email: string }) {
  return accessibilityStatement({
    siteName: `${profile.name}'s site`,
    contact: { href: `mailto:${profile.email}`, label: profile.email },
    date: ACCESSIBILITY_REVIEWED,
    capsomer: true,
    links: "underline",
  });
}

export const meta: Route.MetaFunction = ({ matches }) => {
  const root = rootLoaderData<Awaited<ReturnType<typeof rootLoader>>>(matches);
  if (!root) return [{ title: "Accessibility statement" }];
  const { profile } = root.content;
  const statement = statementFor(profile);
  return pageHead(profile, {
    path: ACCESSIBILITY_PATH,
    title: `${statement.title} | ${profile.name}`,
    description: statement.description,
  });
};

export default function Accessibility() {
  const data = useRouteLoaderData<typeof rootLoader>("root");
  if (!data) return null;
  const statement = statementFor(data.content.profile);
  return (
    <section className="cap-page accessibility-page">
      <h1>{statement.title}</h1>
      <div className="accessibility-statement" dangerouslySetInnerHTML={markup(statement.html)} />
    </section>
  );
}
