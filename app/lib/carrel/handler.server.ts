// Carrel's site API at /api/carrel/v1 and its preview links at /preview/<token>. CARREL_SITE_KEY reaches only those.
import { standardSiteApi, type PublishHook } from "@dustinedwards/site-api";
import { rateLimiterOf } from "~/lib/bindings.server";
import { INDEXNOW_KEY, SITE_URL } from "~/lib/site";
import { createCarrelAdapter } from "./adapter.server";

/**
 * Every hook hears only a publish, the one write that changes what the page says. The webmention hook sends the page
 * itself, since a section's address is the page with a fragment.
 */
function onPublish(hook: PublishHook | undefined, page = false): PublishHook | undefined {
  return (
    hook && {
      name: hook.name,
      on: ["publish"],
      run: (event) =>
        page && event.url !== null
          ? hook.run({ ...event, url: new URL("/", event.url).href })
          : hook.run(event),
    }
  );
}

export function carrelApi(env: Env, origin: string, stylesheets: string[]) {
  return standardSiteApi({
    adapter: createCarrelAdapter(env, { origin, stylesheets }),
    key: env.CARREL_SITE_KEY,
    limiter: rateLimiterOf(env),
    db: env.DB,
    indexNow: { origin: SITE_URL, key: INDEXNOW_KEY },
    hooks: ({ indexNow, webmention }) => [onPublish(indexNow), onPublish(webmention, true)],
  });
}

/** The per-minute cron's job: site-api's maintenance (failed hooks, the store). Carrel holds scheduled changes. */
export async function runCarrelMaintenance(env: Env, now: Date): Promise<void> {
  await carrelApi(env, SITE_URL, []).runMaintenance({ now });
}
