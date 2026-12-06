// The site's copy, one section per row in D1 (`sections`), and the text Carrel edits for each one.
//
// A section's source is a front matter block of JSON values, then a body:
//
//   ---
//   heading: "Positions"
//   ---
//   ## 2022 to present | Director of Publication Services
//
//   BioScience Writers, Houston, Texas
//
// The body is plain paragraphs separated by blank lines ("paragraphs"), or "## dates | title" entries each
// followed by their place ("rows"), or nothing. The page renders every value as text, never as HTML.

import { normalizeNewlines } from "@drdustinedwards/site-helpers/text";

type Link = { label: string; href: string };

export type Row = { when: string; title: string; place: string };
type Heading = { heading: string };

export type Content = {
  profile: {
    name: string;
    office: string;
    employer: string;
    credential: string;
    description: string;
    summary: string;
    email: string;
    images: { about: string };
  } & Search;
  education: Heading & { rows: Row[] };
  positions: Heading & { rows: Row[] };
  teaching: Heading & { rows: Row[] };
  training: Heading & { rows: Row[] };
  publications: Heading & { paragraphs: string[] };
  awards: Heading & { rows: Row[] };
  service: Heading & { rows: Row[] };
  contact: Heading;
  site: {
    nav: Link[];
    resourceLinks: Link[];
    analyticsNote: string;
    notFound: { title: string; body: string; cta: string };
  };
};

export type SectionId = keyof Content;

/**
 * site-api's search fields beside `description`, each optional: the page's own <title>, share card, canonical and
 * noindex. They live in the profile section, the one that already holds the page's description.
 */
type Search = {
  searchTitle?: string;
  image?: string;
  imageAlt?: string;
  canonical?: string;
  noindex?: boolean;
};
const SEARCH: Record<keyof Search, "string" | "flag"> = {
  searchTitle: "string",
  image: "string",
  imageAlt: "string",
  canonical: "string",
  noindex: "flag",
};

type Shape = "string" | "links" | readonly string[];
type Section = {
  title: string;
  anchor: string;
  fields: Record<string, Shape>;
  optional?: Record<string, "string" | "flag">;
  body: "none" | "paragraphs" | "rows";
};

/** Every section, in page order. Carrel edits these and creates no others. */
export const SECTIONS: Record<SectionId, Section> = {
  profile: {
    title: "Name, role and contact details",
    anchor: "/#top",
    fields: {
      name: "string",
      office: "string",
      employer: "string",
      credential: "string",
      description: "string",
      summary: "string",
      email: "string",
      images: ["about"],
    },
    optional: SEARCH,
    body: "none",
  },
  education: {
    title: "Education",
    anchor: "/#education",
    fields: { heading: "string" },
    body: "rows",
  },
  positions: {
    title: "Positions",
    anchor: "/#positions",
    fields: { heading: "string" },
    body: "rows",
  },
  teaching: {
    title: "Courses taught",
    anchor: "/#teaching",
    fields: { heading: "string" },
    body: "rows",
  },
  training: {
    title: "Professional development",
    anchor: "/#training",
    fields: { heading: "string" },
    body: "rows",
  },
  publications: {
    title: "Publications",
    anchor: "/#publications",
    fields: { heading: "string" },
    body: "paragraphs",
  },
  awards: {
    title: "Awards and fellowships",
    anchor: "/#awards",
    fields: { heading: "string" },
    body: "rows",
  },
  service: {
    title: "Service",
    anchor: "/#service",
    fields: { heading: "string" },
    body: "rows",
  },
  contact: {
    title: "Contact",
    anchor: "/#contact",
    fields: { heading: "string" },
    body: "none",
  },
  site: {
    title: "Navigation, footer and 404 page",
    anchor: "/",
    fields: {
      nav: "links",
      resourceLinks: "links",
      analyticsNote: "string",
      notFound: ["title", "body", "cta"],
    },
    body: "none",
  },
};

export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];

export function isSectionId(id: string): id is SectionId {
  return Object.hasOwn(SECTIONS, id);
}

export class SourceError extends Error {}

// URL fields must parse (else every render throws) and not be a script or data link.
const URL_FIELDS = new Set(["about", "image", "canonical"]);
function urlProblem(key: string, value: unknown): void {
  try {
    if (/^(https?|mailto):$/.test(new URL(value as string, "https://example.com").protocol)) return;
  } catch {}
  throw new SourceError(`"${key}" must be a web address, a path or an email link.`);
}

function check(key: string, shape: Shape, value: unknown): void {
  const isString = (v: unknown) => typeof v === "string";
  if (shape === "string") {
    if (!isString(value)) throw new SourceError(`"${key}" must be text.`);
  } else if (shape === "links") {
    const ok =
      Array.isArray(value) &&
      value.every(
        (l) =>
          l &&
          typeof l === "object" &&
          isString(l.label) &&
          isString(l.href) &&
          Object.keys(l).length === 2,
      );
    if (!ok) throw new SourceError(`"${key}" must be a list of { "label": ..., "href": ... }.`);
    for (const l of value as Link[]) urlProblem(`${key}" link "${l.label}`, l.href);
  } else {
    const ok =
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      shape.every((k) => isString((value as Record<string, unknown>)[k])) &&
      Object.keys(value).length >= shape.length;
    if (!ok)
      throw new SourceError(
        `"${key}" must have ${shape.map((k) => `"${k}"`).join(", ")}, each text.`,
      );
    for (const k of shape.filter((k) => URL_FIELDS.has(k)))
      urlProblem(k, (value as Record<string, unknown>)[k]);
  }
}

const paragraphsOf = (body: string) =>
  body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Each row is "## when | title", then one paragraph: the place. */
function rowsOf(body: string): Row[] {
  const rows: Row[] = [];
  for (const block of body.split(/^## /m).slice(1)) {
    const newline = block.indexOf("\n");
    const head = (newline === -1 ? block : block.slice(0, newline)).trim();
    const text = paragraphsOf(newline === -1 ? "" : block.slice(newline + 1));
    const bar = head.indexOf(" | ");
    const when = bar === -1 ? "" : head.slice(0, bar).trim();
    const title = bar === -1 ? "" : head.slice(bar + 3).trim();
    if (!when || !title || text.length !== 1)
      throw new SourceError(
        `Each entry is "## dates | title" followed by one paragraph for the place (see "${head || "untitled"}").`,
      );
    rows.push({ when, title, place: text[0] });
  }
  if (body.split(/^## /m)[0].trim())
    throw new SourceError('Text before the first "## dates | title" has nowhere to go.');
  return rows;
}

/** Reads one section's source. Throws SourceError, in words for the writer, when it does not fit. */
export function parseSection<K extends SectionId>(id: K, source: string): Content[K] {
  const section = SECTIONS[id];
  const normalized = normalizeNewlines(source);
  if (!normalized.startsWith("---\n"))
    throw new SourceError("The source must start with a --- front matter block.");
  const close = normalized.indexOf("\n---", 3);
  if (close === -1) throw new SourceError("The front matter block has no closing ---.");
  const out: Record<string, unknown> = {};
  for (const line of normalized.slice(4, close).split("\n")) {
    if (!line.trim()) continue;
    const colon = line.indexOf(":");
    const key = colon === -1 ? line.trim() : line.slice(0, colon).trim();
    const optional = section.optional?.[key];
    if (!Object.hasOwn(section.fields, key) && !optional)
      throw new SourceError(`"${key}" is not a field of this section.`);
    try {
      out[key] = JSON.parse(line.slice(colon + 1));
    } catch {
      throw new SourceError(`"${key}" is not valid JSON.`);
    }
    if (optional && typeof out[key] !== (optional === "flag" ? "boolean" : "string")) {
      throw new SourceError(`"${key}" must be ${optional === "flag" ? "true or false" : "text"}.`);
    }
    // A blank optional field is the site's default, so it is not kept.
    if (optional && (out[key] === "" || out[key] === false)) delete out[key];
    else if (URL_FIELDS.has(key)) urlProblem(key, out[key]);
  }
  for (const [key, shape] of Object.entries(section.fields)) {
    if (!(key in out)) throw new SourceError(`"${key}" is missing.`);
    check(key, shape, out[key]);
    if (URL_FIELDS.has(key)) urlProblem(key, out[key]);
  }
  const body = normalized.slice(close + 4).replace(/^\n/, "");
  if (section.body === "paragraphs") out.paragraphs = paragraphsOf(body);
  else if (section.body === "rows") out.rows = rowsOf(body);
  else if (body.trim())
    throw new SourceError("This section has no body; everything goes in the front matter.");
  return out as Content[K];
}

/** Writes one section's source, the inverse of parseSection. */
export function renderSection<K extends SectionId>(id: K, value: Content[K]): string {
  const section = SECTIONS[id];
  const record = value as Record<string, unknown>;
  const lines = [
    ...Object.keys(section.fields),
    ...Object.keys(section.optional ?? {}).filter((k) => record[k]),
  ].map((k) => `${k}: ${JSON.stringify(record[k])}`);
  let body = "";
  if (section.body === "paragraphs") body = (record.paragraphs as string[]).join("\n\n");
  if (section.body === "rows")
    body = (record.rows as Row[])
      .map((r) => `## ${r.when} | ${r.title}\n\n${r.place}`)
      .join("\n\n");
  return `---\n${lines.join("\n")}\n---\n${body ? `${body}\n` : ""}`;
}
