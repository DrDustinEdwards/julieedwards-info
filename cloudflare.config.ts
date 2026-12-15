/// <reference types="node" />
// The Worker's configuration (cf 1, @cloudflare/vite-plugin 2). The D1 database's id stays out of git (public repo): CI's
// deploy sets JULIEEDWARDS_D1_DATABASE_ID from the repository variable D1_DATABASE_ID, and the placeholder stands in for a
// local build and the tests. Secrets are set with `cf workers secrets`, never here: CARREL_SITE_KEY (Carrel's key for this
// site), ANTHROPIC_API_KEY (the media suggestions, straight at Anthropic) and, optionally, OPERATOR_TOKEN (the bearer Capsid
// Admin calls /api/operator with).
import { bindings, defineConfig, exports, triggers } from "cf/config";

const ZERO_D1 = "00000000-0000-4000-8000-000000000000";

export default defineConfig({
  worker: {
    name: "julieedwards",
    compatibilityDate: "2026-10-19",
    compatibilityFlags: ["nodejs_compat", "enable_request_signal"],
    entrypoint: "./workers/app.ts",
    // The site is served on its Custom Domains only, as they are attached today: workers.dev and preview URLs are off,
    // and a deploy cannot turn them back on.
    workersDev: false,
    previewUrls: false,
    domains: ["julieedwards.info", "www.julieedwards.info"],
    // Run the gateway next to D1. The primary is in Chicago (Workers traces, D1 `served_by_colo` ORD, 2026-12-12), so
    // the hint is Azure's Chicago region: with aws:us-east-1 (Virginia) each gateway D1 trip took a median 52 ms, as
    // txasm's did before its move to the same region (48 -> 17 ms). Static assets and stored pages are still served
    // from the visitor's colo; the Renderer and the cron read the nearest copy instead (site-runtime ./d1-session).
    placement: {
      region: "azure:northcentralus",
    },
    // The page's edge cache (workers/app.ts). The default export is the GATEWAY, cache disabled, so it runs on every
    // request (the CSP report receiver, /media and Carrel's API). It calls the Renderer through ctx.exports with the path
    // as the cache key, and the Renderer's responses are stored. Only a response a route marks shared
    // (site-runtime ./edge-cache, publicPageHeaders) is kept; the rest are sent no-store. Carrel's writes purge the tag. No
    // `cross_version_cache`, so the Worker version stays in the key and every deploy starts cold.
    cache: {
      enabled: true,
    },
    observability: {
      enabled: true,
      // Every invocation's logs are kept: the site's traffic is far under Workers Logs' daily cap.
      logs: {
        enabled: true,
        headSamplingRate: 1,
      },
      // Traces at 10%, as the other sites: they show which colo answers each D1 query, which placement is tuned by.
      traces: {
        enabled: true,
        headSamplingRate: 0.1,
      },
    },
    // Every minute: site-api's maintenance (failed publish hooks run again). 03:37 UTC nightly: the D1 dump, the media
    // files backup and the 404 prune (app/lib/cron.server.ts).
    triggers: [
      triggers.scheduled({
        schedule: "* * * * *",
      }),
      triggers.scheduled({
        schedule: "37 3 * * *",
      }),
    ],
    env: {
      // The deployed commit for /health's `sha`: the deploy job's build reads GITHUB_SHA. Empty for a local build.
      DEPLOY_SHA: bindings.text(process.env.GITHUB_SHA ?? ""),
      // The site's copy (app/lib/source.ts), seeded by drizzle/0001_seed.sql and rewritten as the CV by drizzle/0011_cv_sections.sql.
      DB: bindings.d1({
        name: "julieedwards",
        id: process.env.JULIEEDWARDS_D1_DATABASE_ID || ZERO_D1,
      }),
      // BACKUPS: nightly D1 dumps, and copies of the media files under files/media/ (d1-dump, app/lib/backup.server.ts).
      // MEDIA: the media library Carrel uploads to (app/lib/media), each file under uploads/ and served at /media/<key>, with
      // the earlier bytes of a replaced or turned file under history/, which is never served. Both buckets must exist before
      // the deploy that names them.
      BACKUPS: bindings.r2({
        name: "julieedwards-backups",
      }),
      MEDIA: bindings.r2({
        name: "julieedwards-media",
      }),
      // Cloudflare Images: each library picture's sizes for the page (site-runtime ./image, /media/<key>?w=), and the
      // turns, mirrors and shrinks an editor asks for in Carrel. Carries no id.
      IMAGES: bindings.images({}),
      // The deployed version's id and time: /health's cron check holds a job's "never ran" warning until its first window
      // since the deploy has passed.
      CF_VERSION_METADATA: bindings.versionMetadata(),
      // CSP violation reports (/csp-report), per address. Loose, because a page tripping ten rules sends ten.
      // namespace must be this site's own: sites sharing one share counters.
      CSP_REPORT_RATE_LIMIT: bindings.rateLimit({
        namespace: "7502",
        simple: {
          limit: 60,
          period: 60,
        },
      }),
      // Per-key rate limits for the operator API (/api/operator, site-runtime ./operator) and Carrel's site API: site-runtime's
      // RateLimiter, exported from workers/app.ts, one SQLite-backed instance per key.
      RATE_LIMITER: bindings.durableObject({
        worker: "julieedwards",
        exportName: "RateLimiter",
      }),
    },
    // The class already lives as a SQLite Durable Object (the old `migrations` v1, now retired: moving to `exports` needs no
    // data migration). Gradual deploys are not offered for a Worker with these, so the deploy ships at 0.
    exports: {
      RateLimiter: exports.durableObject({
        storage: "sqlite",
      }),
      default: exports.worker({
        cache: {
          enabled: false,
        },
      }),
      Renderer: exports.worker({
        cache: {
          enabled: true,
        },
      }),
    },
  },
});
