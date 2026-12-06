// The migrations are the only copy of the site's text, so it must read back exactly as written, and a source
// Carrel sends that does not fit a section must be refused rather than reach the page.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseSection,
  renderSection,
  SECTION_IDS,
  SourceError,
  type SectionId,
} from "../app/lib/source.ts";
import { migratedDb } from "./site.ts";

// The text the migrations leave in D1 is the only copy of the site's text, so it must read back exactly as written.
const sources = new Map(
  (
    migratedDb().prepare("SELECT id, published FROM sections ORDER BY rowid").all() as {
      id: string;
      published: string;
    }[]
  )
    .filter((r) => (SECTION_IDS as string[]).includes(r.id))
    .map((r) => [r.id, r.published]),
);

test("every section is seeded and reads back to the same text", () => {
  assert.deepEqual([...sources.keys()].sort(), [...SECTION_IDS].sort());
  for (const [id, source] of sources) {
    assert.equal(renderSection(id as SectionId, parseSection(id as SectionId, source)), source, id);
  }
});

test("an entry's dates, title and place read back, and neighbours at one place stay separate rows", () => {
  const positions = parseSection("positions", sources.get("positions") as string);
  assert.deepEqual(positions.rows[0], {
    when: "2022 to present",
    title: "Director of Publication Services",
    place: "BioScience Writers, Houston, Texas",
  });
  assert.equal(positions.rows.filter((r) => r.place.startsWith("BioScience")).length, 3);
});

test("a source that does not fit its section is refused", () => {
  const bad = [
    ["publications", 'heading: "Publications"\n---\nText'], // no front matter opening
    ["publications", "---\nheading: 3\n---\nText"], // wrong type
    ["publications", '---\nheading: "x"\ntitle: "y"\n---\nText'], // unknown field
    ["positions", '---\nheading: "x"\n---\nLoose text\n\n## 2020 | A\n\nBody'], // text before the first entry
    ["positions", '---\nheading: "x"\n---\n## No dates\n\nBody'], // an entry with no dates
    ["positions", '---\nheading: "x"\n---\n## 2020 | A\n'], // an entry with no place
    [
      "site",
      '---\nnav: [{"label":"a"}]\nresourceLinks: []\nanalyticsNote: ""\nnotFound: {"title":"a","body":"b","cta":"c"}\n---\n',
    ], // a link with no href
  ] as const;
  for (const [id, source] of bad)
    assert.throws(() => parseSection(id, source), SourceError, source);
});

test("the profile keeps site-api's search fields when set, drops a blank one, and only the profile takes them", () => {
  const profile = sources.get("profile")!;
  const withSearch = profile.replace(
    "\n---\n",
    '\nsearchTitle: "Julie Edwards for school board"\nimageAlt: ""\nnoindex: true\n---\n',
  );
  const parsed = parseSection("profile", withSearch);
  assert.equal(parsed.searchTitle, "Julie Edwards for school board");
  assert.equal(parsed.noindex, true);
  assert.equal("imageAlt" in parsed, false);
  assert.deepEqual(parseSection("profile", renderSection("profile", parsed)), parsed);
  assert.throws(
    () => parseSection("profile", profile.replace("\n---\n", '\nnoindex: "yes"\n---\n')),
    SourceError,
  );
  assert.throws(
    () => parseSection("contact", '---\nheading: "x"\nsearchTitle: "y"\n---\n'),
    SourceError,
  );
});

test("a link or picture address the page cannot turn into a URL is refused", () => {
  const profile = (extra: string) =>
    (sources.get("profile") as string).replace(/\nimages: .*/, extra);
  assert.throws(
    () => parseSection("profile", profile('\nimages: {"about":"https://"}')),
    SourceError,
  );
  assert.throws(
    () => parseSection("profile", profile('\nimages: {"about":"javascript:alert(1)"}')),
    SourceError,
  );
  // A live row saved before the picture fields were dropped still reads.
  const legacy = parseSection(
    "profile",
    profile('\nimages: {"about":"/a.jpg","portrait":"","flyer":""}'),
  );
  assert.deepEqual(legacy.images, { about: "/a.jpg", portrait: "", flyer: "" });
  const links =
    '---\nnav: [{"label":"a","href":"data:text/html,x"}]\nresourceLinks: []\nanalyticsNote: ""\nnotFound: {"title":"a","body":"b","cta":"c"}\n---\n';
  assert.throws(() => parseSection("site", links), SourceError);
});
