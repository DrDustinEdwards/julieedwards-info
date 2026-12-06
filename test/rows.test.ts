// Neighboring entries at one place are drawn as one row with the place written once; entries at different places,
// or the same place with another between them, stay apart.
import { test } from "node:test";
import assert from "node:assert/strict";
import { groupRows } from "../app/lib/rows.ts";

const row = (when: string, place: string) => ({ when, title: `Title ${when}`, place });

test("neighbors at the same place are grouped in order", () => {
  const groups = groupRows([
    row("2022", "BioScience Writers"),
    row("2021", "BioScience Writers"),
    row("2017", "Tarleton"),
    row("2010", "NIH"),
  ]);
  assert.deepEqual(
    groups.map((g) => g.map((r) => r.when)),
    [["2022", "2021"], ["2017"], ["2010"]],
  );
});

test("the same place with another between stays two groups, and no rows make no groups", () => {
  const groups = groupRows([row("2020", "A"), row("2019", "B"), row("2018", "A")]);
  assert.equal(groups.length, 3);
  assert.deepEqual(groupRows([]), []);
});
