import { describe, expect, it } from "vitest";

import { sortingOf } from "./dictionary-ranking.utilities";

describe(sortingOf, () => {
  it("defaults to relevance, best first, count ordering headings only", () => {
    expect(sortingOf([{ field: "count", order: "ascending" }])).toStrictEqual([
      { field: "sort:score", order: "descending" },
    ]);
  });

  it("keeps the chosen sorts in turn, the lemma's two keys in one direction", () => {
    expect(
      sortingOf([
        { field: "frequency", order: "ascending" },
        { field: "lemma", order: "descending" },
      ]),
    ).toStrictEqual([
      { field: "sort:uses", order: "ascending" },
      { field: "sort:alphabetical", order: "descending" },
      { field: "sort:lemma", order: "descending" },
    ]);
  });
});
