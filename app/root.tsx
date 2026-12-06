import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  useLocation,
  useRouteError,
  useRouteLoaderData,
} from "react-router";
import { SITE_SCRIPT } from "virtual:islands";
import { markup } from "capsomer/behavior/trusted-html";
import { ErrorPage, errorTitle } from "capsomer/react/error-page";
import { iconLinks } from "@drdustinedwards/site-helpers/icons";
import { jsonLd } from "@drdustinedwards/site-helpers/schema";
import type { Route } from "./+types/root";
import { SiteChrome } from "./components/Chrome";
import { getEnv } from "@dustinedwards/site-runtime/context";
import { cloudflareBeaconPinned, searchForAgentsMeta } from "@dustinedwards/site-runtime/csp";
import { loadContent } from "./lib/content.server";
import {
  BRAND_GREEN,
  pageHead,
  SITE_URL,
  WEB_ANALYTICS_BEACON,
  WEB_ANALYTICS_TOKEN,
} from "./lib/site";
import { structuredData } from "./lib/structured-data";
import { THEME_SCRIPT } from "./lib/theme";
import { ThemeColor } from "capsomer/react/theme-switch";
import "./app.css";

export async function loader({ context }: Route.LoaderArgs) {
  return loadContent(getEnv(context));
}

export const meta: Route.MetaFunction = ({ loaderData: data, error, location }) => {
  if (!data) return [{ title: "Error" }];
  const { profile, site } = data.content;
  // A 404 is not the home page: no home canonical or JSON-LD.
  if (error) {
    const notFound = isRouteErrorResponse(error) && error.status === 404;
    return [
      {
        title: notFound
          ? `${site.notFound.title.replace(/\.$/, "")} | ${profile.name}`
          : errorTitle(error, profile.name),
      },
    ];
  }
  // Another page writes its own head.
  if (location.pathname !== "/") return [];
  return [
    // The profile's search fields, where set; the share card keeps the name and office.
    ...pageHead(profile, {
      path: "/",
      title: profile.searchTitle || `${profile.name} | ${profile.office}, ${profile.employer}`,
      socialTitle: `${profile.name} | ${profile.office}, ${profile.employer}`,
      description: profile.description,
      image: data.shareImage,
      canonical: profile.canonical || undefined,
      noindex: profile.noindex,
    }),
    ...structuredData(profile).map(jsonLd),
  ];
};

export const links: Route.LinksFunction = () => iconLinks();

const THEME_COLOR = { light: "#ffffff", dark: BRAND_GREEN };

export function Layout({ children }: { children: React.ReactNode }) {
  const data = useRouteLoaderData<typeof loader>("root");
  const content = data?.content;
  const base = useLocation().pathname === "/" ? "" : "/";
  return (
    <html lang="en" data-family="forest" data-cap-site="julieedwards">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="text-scale" content="scale" />
        {/* The theme is chosen in the browser (THEME_SCRIPT), so the server writes both. */}
        <ThemeColor ground={THEME_COLOR} />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={markup(THEME_SCRIPT)} />
        {/* Every page leaves with no-transform (workers/app.ts), so Cloudflare adds neither of these and the page
            writes them itself: the Search for Agents lines and the Web Analytics beacon. */}
        {searchForAgentsMeta(SITE_URL).map((line) => (
          <meta key={line.name} {...line} />
        ))}
        <script
          {...cloudflareBeaconPinned(WEB_ANALYTICS_TOKEN)}
          data-cf-beacon={WEB_ANALYTICS_BEACON}
          suppressHydrationWarning
        />
      </head>
      <body>
        {content ? (
          <>
            <SiteChrome content={content} base={base}>
              {children}
            </SiteChrome>
            <script {...SITE_SCRIPT} defer />
          </>
        ) : (
          <main id="main">{children}</main>
        )}
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const data = useRouteLoaderData<typeof loader>("root");
  const notFound = data?.content.site.notFound;
  // The Layout already holds the page's main.
  const words =
    isRouteErrorResponse(error) && error.status === 404 && notFound
      ? { title: notFound.title, text: notFound.body, homeLabel: notFound.cta }
      : {};
  return <ErrorPage error={error} home="/" as="div" dev={import.meta.env.DEV} {...words} />;
}
