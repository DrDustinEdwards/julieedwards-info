// Nightly D1 dump and MEDIA files into BACKUPS. `sections` must dump exactly its live row count, or the dump stays
// unmarked and /health's backup age warns.
import { createSiteBackup } from "@dustinedwards/d1-dump";

export const backup = createSiteBackup<Env>({
  dump: {
    required: ["section_revisions"],
    counted: ["sections"],
    exclude: ["preview_links"],
    credentials: true,
  },
  // Inside its job's four-minute timeout (cron.server.ts); the next night goes on from where it stopped.
  files: [{ name: "media", source: (env) => env.MEDIA, timeBudgetMs: 180_000 }],
});
