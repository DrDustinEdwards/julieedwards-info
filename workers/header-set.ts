// The header set every response carries; `npm run headers` writes public/_headers from the same entry.
import { TDM_RESERVATION_HEADERS } from "@drdustinedwards/site-helpers/robots";
import { buildSecurityHeaders } from "@dustinedwards/site-runtime/headers";
import { julieedwardsInfo } from "@dustinedwards/site-runtime/sites";

// TDMRep reserves training rights, as /ai.txt says.
export const SECURITY_HEADERS: Readonly<Record<string, string>> = Object.freeze({
  ...buildSecurityHeaders({ site: julieedwardsInfo }),
  ...TDM_RESERVATION_HEADERS,
});
