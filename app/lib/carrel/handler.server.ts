// Carrel's site API at /api/carrel/v1 and its preview links at /preview/<token>. CARREL_SITE_KEY reaches only those.
import { standardSiteApi, type PublishHook } from "@dustinedwards/site-api";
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
    limiter: env.RATE_LIMITER,
    db: env.DB,
    indexNow: { origin: SITE_URL, key: INDEXNOW_KEY },
    hooks: ({ indexNow, purge, webmention }) => [
      onPublish(indexNow),
      onPublish(purge),
      onPublish(webmention, true),
    ],
  });
}

/** The per-minute cron's job: due schedules go live with a publish's hooks; a failure is tried next minute. */
export async function runCarrelSchedules(env: Env, now: Date): Promise<void> {
  await carrelApi(env, SITE_URL, []).runSchedulesOrThrow({ now });
}
