# julieedwards.info

Site for Julie Edwards, a science editor: her CV on one page.
React Router 8 on a Cloudflare Worker, with the page's copy in D1 (Drizzle) and a nightly D1 dump into R2.

## Run locally

    cp wrangler.jsonc.example wrangler.jsonc
    cp .dev.vars.example .dev.vars
    npm install
    npm run db:migrate   # creates the local D1 and writes the copy
    npm run dev          # http://localhost:5173

Local dev runs without a Cloudflare sign-in (`remoteBindings: false` in `vite.config.ts`). A media suggestion
calls Anthropic with `ANTHROPIC_API_KEY`; without that key in `.dev.vars` it is refused.

## Edit content

The copy is ten sections in D1 (`app/lib/source.ts` lists them and their fields). The page is her CV: the profile,
education, positions, courses taught, professional development, publications, awards, service and contact, and
one section for the navigation, footer and 404 page. An entry in a CV section is a line `## 2022 to present | Title`
followed by one paragraph for the place; neighboring entries at the same place are drawn as one row. The
publications are plain paragraphs, one per reference. Carrel edits them through the site API at `/api/carrel/v1`
(`app/lib/carrel/sections.server.ts`): a save is a draft nobody sees, a publish puts it on the page; Carrel holds a
scheduled update and publishes it at its time. A retried write answers what it answered the first time, and a
preview link Carrel makes (`/preview/<token>`) shows a section's current draft to anyone holding it until it expires
(site-api's store, `drizzle/0006_site_api_store.sql`). A section is never added, taken down, renamed, trashed or
deleted. `drizzle/0001_seed.sql` is the copy the site started with, and `drizzle/0011_cv_sections.sql` turned it into
the CV and `drizzle/0012_cv_cleanup.sql` removed the old school board rows; Carrel's history keeps the earlier profile, contact and site text. A new image
host also goes in the policy's `img` sources in `workers/security-headers.ts`; today the page draws only its own
library pictures.

Pictures come from the media library Carrel's media page manages (`app/lib/carrel/media-adapter.server.ts`):
the files in the `MEDIA` bucket under `uploads/`, their alt text, tags, credit and history in D1
(`drizzle/0002_media.sql`). A section uses a file by naming its address, `/media/uploads/...`, as the
profile's `images.about` names the intro photo; the page then draws it at responsive sizes with its own alt
text and focal point (`app/lib/media/images.ts`). Any other address is drawn as written. "Used by" and every
delete read the sections' published text and waiting drafts, so a file a section names cannot be deleted.

## How it runs

- `workers/app.ts`: Carrel's API, the CSP report sink, `/media/*` (the library's files and their sizes,
  through the Images binding, `app/lib/media/serve.server.ts`), then React Router; every response gets the
  site-runtime security headers, and `www` answers with a 301 to the apex. The build writes the same set into
  the static files' `public/_headers` (`site-runtime-headers`, the `headers` script), since those never reach the Worker. 404s are
  counted per path and referring host (site-runtime `./not-found`). Every minute a cron runs site-api's maintenance
  (failed hooks run again); the nightly cron runs the d1-dump backup, the media files backup and the 404 prune. Both go through site-runtime
  `runJobs`; `/health` reports the backups' age, the MEDIA bucket and the jobs. `.github/workflows/restore-drill.yml` restores the newest dump weekly.
- The page ships no React to the browser: `/site.js` (`app/site.ts`, bundled by
  `vite.config.ts`) runs Capsomer's site header and theme button, and the pre-paint theme script is trusted by hash.
