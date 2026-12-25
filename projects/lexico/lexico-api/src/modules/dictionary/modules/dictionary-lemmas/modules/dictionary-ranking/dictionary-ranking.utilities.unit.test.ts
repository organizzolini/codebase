import { describe, expect, it } from "vitest";

import { orderOf } from "./dictionary-ranking.utilities";

describe(orderOf, () => {
  it("defaults to relevance, then the lemma and id", () => {
    expect(orderOf([{ field: "count", order: "ascending" }])).toStrictEqual([
      "score desc nulls last",
      "sort_lemma",
      "lemma",
      "id",
    ]);
  });

  it("keeps the chosen sorts in turn", () => {
    expect(
      orderOf([
        { field: "frequency", order: "ascending" },
        { field: "alphabetical", order: "descending" },
      ]),
    ).toStrictEqual([
      "frequency asc nulls last",
      "sort_lemma desc nulls last",
      "lemma desc",
      "sort_lemma",
      "lemma",
      "id",
    ]);
  });
});
