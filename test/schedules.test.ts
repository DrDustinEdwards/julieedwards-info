// A section Carrel schedules goes live from the cron at its time and no sooner, through site-api's handler and its
// runSchedules (what workers/app.ts calls every minute), over the site's own migrations in SQLite. The hooks hear it as
// they hear a Carrel publish, so IndexNow, the page purge and the webmentions follow. A section is always live, so a
// saved draft reads as published with hasDraft, and the history names the actor of each change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fakeD1, migratedDb, site } from "./site.ts";

const { createSiteClient } = await import("@dustinedwards/site-api/client");
const { createSiteApi } = await import("@dustinedwards/site-api");
const { d1SiteApiStore } = await import("@dustinedwards/site-api/store");
const { memoryLimiter } = await import("@dustinedwards/site-api/testing");
const { carrelSections } = await site("lib/carrel/sections.server.ts");

test("a scheduled section goes live from the cron at its time, and the publish hooks hear it", async () => {
  const db = migratedDb();
  const env = { DB: fakeD1(db) };
  const heard: Array<{ action: string; trigger: string; url: string | null }> = [];
  const origin = "https://sample.example.com";
  const key = "sample-schedule-key-at-least-32-characters";
  const adapter = {
    site: { id: "sample", name: "Sample", origin },
    preview: { render: async () => "" },
    ...carrelSections(env, () => {}),
  };
  const api = createSiteApi({
    adapter,
    key,
    limiter: memoryLimiter(),
    store: d1SiteApiStore(env.DB),
    hooks: [
      { name: "spy", on: ["publish"], run: (e: (typeof heard)[number]) => void heard.push(e) },
    ],
    log: () => {},
  });
  const client = createSiteClient({
    baseUrl: origin,
    key,
    fetch: (async (input: Parameters<typeof fetch>[0], init?: RequestInit) =>
      api.handle(new Request(input, init))) as typeof fetch,
  });
  const live = () =>
    db.prepare("SELECT published, published_at FROM sections WHERE id = 'about'").get() as {
      published: string;
      published_at: string;
    };
  const before = live().published;
  const fresh = await client.get("about");
  assert.deepEqual([fresh.status, fresh.hasDraft], ["published", false]);

  const source = '---\nheading: "About Me"\n---\nA sample paragraph.\n';
  const saved = await client.saveDraft("about", {
    source,
    expectedVersion: fresh.version,
    changeId: "c1",
    actor: { name: "Julie" },
  });
  const drafted = await client.get("about");
  assert.deepEqual([drafted.status, drafted.hasDraft], ["published", true]);
  for (const status of ["published", "draft"] as const)
    assert.ok((await client.list({ status })).items.some((i) => i.id === "about" && i.hasDraft));
  const publishAt = "2030-01-01T15:00:00.000Z";
  const scheduled = await client.schedule("about", {
    publishAt,
    expectedVersion: saved.version,
    changeId: "c2",
    actor: { name: "Dustin" },
  });
  assert.deepEqual(
    [scheduled.status, scheduled.scheduledUpdate?.publishAt],
    ["published", publishAt],
  );
  const doc = await client.get("about");
  assert.deepEqual(
    [doc.status, doc.scheduledUpdate?.publishAt, doc.source],
    ["published", publishAt, source],
  );

  // Before its time nothing moves; at it, the draft is the page, dated by its schedule, and the hooks hear a publish.
  assert.equal(
    (await api.runSchedules({ now: new Date("2030-01-01T14:59:00Z") })).applied.length,
    0,
  );
  assert.equal(live().published, before);
  assert.equal(
    (await api.runSchedules({ now: new Date("2030-01-01T15:00:30Z") })).applied.length,
    1,
  );
  assert.deepEqual({ ...live() }, { published: source, published_at: publishAt });
  const after = await client.get("about");
  assert.deepEqual([after.status, after.scheduledUpdate ?? null], ["published", null]);
  assert.deepEqual(
    heard.map((e) => [e.action, e.trigger, e.url]),
    [["publish", "schedule", `${origin}/#about`]],
  );
  // The revision kept before it is recorded under the change that scheduled it, and a second pass finds nothing.
  // The newest revision is the section as it stands now (Carrel's history shows the live version first).
  const { items } = await client.revisions("about");
  assert.equal(items[0]!.version, after.version);
  assert.deepEqual(
    items.slice(0, 4).map((r) => r.author),
    ["julieedwards", "Dustin", "Julie", "julieedwards"],
  );
  assert.match(items[1]!.message ?? "", /c2/);
  assert.equal(
    (await api.runSchedules({ now: new Date("2030-01-01T15:01:00Z") })).applied.length,
    0,
  );
});
