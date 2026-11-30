// Library pictures on the page. One `defineImages`, so the page never asks /media for a size the route refuses.
import { defineImages, type ImageAttributes } from "@dustinedwards/site-runtime/image";
import { SITE_URL } from "~/lib/site";

/** Every upload's key starts here; a file's earlier bytes are kept under history/, never served. */
export const UPLOAD_PREFIX = "uploads/";

/** A library address inside text: the key is the first group. */
export const LIBRARY_ADDRESS = /\/media\/(uploads\/[^?#\s"'\\<>]+)/;

export const mediaUrl = (key: string) => `/media/${key}`;

/** The library key an address names, by its path or its full address on this site; null for any other address. */
export function libraryKeyOf(address: string): string | null {
  const path = address.startsWith(SITE_URL) ? address.slice(SITE_URL.length) : address;
  const match = path.startsWith("/media/") ? LIBRARY_ADDRESS.exec(path) : null;
  return match ? match[1] : null;
}

/** `about` is the photo beside About Me, half the screen from 820px (app.css) and all of it below. */
export const images = defineImages({
  uses: {
    about: { layout: "full-width" },
  },
});

export type ImageUse = "about";

export type LibraryPhoto = ImageAttributes & { alt: string; focus: string | null };

/** Absent: that place shows what its address names. */
export type Photos = { about?: LibraryPhoto };

/**
 * The page's attributes for one stored file. `version` puts a hash of the bytes in the address, so a size cached
 * forever is never stale; `origin` is for Carrel's preview, shown on Carrel's own origin. From 820px the box is about
 * square, so a wider picture fills it by its height and `sizes` asks for that much more width.
 */
export function libraryPhoto(
  file: {
    key: string;
    width: number | null;
    height: number | null;
    sha256: string;
    focus: string | null;
    alt: string;
    placeholder?: string | null;
    color?: string | null;
  },
  use: ImageUse,
  origin = "",
): LibraryPhoto {
  const src = `${origin}${mediaUrl(file.key)}`;
  const wide = file.width && file.height ? Math.max(1, file.width / file.height) : 1;
  const attributes = images.attributes(
    {
      src,
      width: file.width,
      height: file.height,
      focus: file.focus,
      version: file.sha256,
      placeholder: file.placeholder,
      color: file.color,
    },
    use,
  );
  return {
    ...attributes,
    sizes: `(width < 820px) 100vw, ${Math.round(47 * wide)}vw`,
    alt: file.alt,
    focus: file.focus,
  };
}
