import type { Row } from "./source";

/** Neighboring entries at the same place read as one: the place is written once, beside all their dates. */
export function groupRows(rows: Row[]): Row[][] {
  const groups: Row[][] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (last && last[0].place === row.place) last.push(row);
    else groups.push([row]);
  }
  return groups;
}
