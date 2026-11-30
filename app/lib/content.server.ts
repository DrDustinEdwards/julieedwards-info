// The page's copy, read from D1: every section's published source, parsed. A section that will not parse is a server
// error, never a page with a hole in it (Carrel's saves are parsed before they land).
import type { HeadImage } from "@drdustinedwards/site-helpers/head";
import { getDb } from "~/db/index.server";
import { sections } from "~/db/schema";
import { libraryPhoto, mediaUrl, type Photos } from "./media/images";
import { libraryFile } from "./media/store.server";
import { SITE_URL } from "./site";
import { parseSection, SECTION_IDS, type Content } from "./source";

/** The library pictures the sections name. An address the library does not hold is left to the page as written. */
export async function libraryPhotos(env: Env, content: Content, origin = ""): Promise<Photos> {
  const file = await libraryFile(env, content.profile.images.about);
  return file
    ? {
        about: libraryPhoto(
          { ...file, alt: file.alt.trim() || content.profile.name },
          "about",
          origin,
        ),
      }
    : {};
}

/** The share card the profile's search field `image` names, when it names a library file. */
async function shareImage(env: Env, profile: Content["profile"]): Promise<HeadImage | null> {
  const file = profile.image ? await libraryFile(env, profile.image) : null;
  if (!file) return null;
  return {
    url: `${SITE_URL}${mediaUrl(file.key)}?v=${file.sha256.slice(0, 12)}`,
    width: file.width ?? undefined,
    height: file.height ?? undefined,
    alt: profile.imageAlt?.trim() || file.alt.trim() || profile.name,
  };
}

export async function loadContent(
  env: Env,
): Promise<{ content: Content; updatedAt: string; photos: Photos; shareImage: HeadImage | null }> {
  const rows = await getDb(env).select().from(sections);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const parsed: Record<string, unknown> = {};
  for (const id of SECTION_IDS) {
    const row = byId.get(id);
    if (!row) throw new Error(`Section "${id}" is missing from D1; apply the migrations.`);
    parsed[id] = parseSection(id, row.published);
  }
  const content = parsed as Content;
  const updatedAt = rows.reduce((max, r) => (r.publishedAt > max ? r.publishedAt : max), "");
  const [photos, share] = await Promise.all([
    libraryPhotos(env, content),
    shareImage(env, content.profile),
  ]);
  return { content, updatedAt, photos, shareImage: share };
}
