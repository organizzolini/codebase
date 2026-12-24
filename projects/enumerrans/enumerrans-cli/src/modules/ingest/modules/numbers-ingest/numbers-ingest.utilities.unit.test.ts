import { createHash } from "node:crypto";

import { describe, expect, it } from "vitest";

import { NUMBER_TAGS_TABLE, NUMBERS_TABLE } from "./numbers-ingest.constants";
import {
  aliquotEdgesOf,
  divisorEdgesOf,
  ingestedNumber,
  numberRows,
  numberSource,
  numberTagsOf,
  syncChunkSql,
} from "./numbers-ingest.utilities";

/** Every row, tag and edge to 10,000, as factorizing each number gave. */
const DIGEST_TO_10000 = "PXx0dMjZ3HE0gOGPMWpJkhsnnvj+E9xLpEzlkximM9E=";

/** Hashes rows and edges in an order independent of the chunks. */
function digestOf(chunks: readonly ReturnType<typeof numberRows>[]): string {
  const hash = createHash("sha256");
  const byName = (object: object): object =>
    Object.fromEntries(
      Object.entries(object).toSorted(([a], [b]) => (a < b ? -1 : 1)),
    );
  for (const { row, tags } of chunks.flatMap(({ numbers }) => numbers)) {
    hash.update(`${JSON.stringify([byName(row), [...tags].toSorted()])}\n`);
  }
  const edges = [
    chunks
      .flatMap(({ divisorEdges }) => divisorEdges)
      .map(({ source, target }) => `${source}>${target}`),
    chunks
      .flatMap(({ aliquotEdges }) => aliquotEdges)
      .map(({ kind, source, target }) => `${kind}:${source}>${target}`),
  ];
  for (const edge of edges.flatMap((list) => list.toSorted())) {
    hash.update(`${edge}\n`);
  }

  return hash.digest("base64");
}

describe("numbers ingest utilities", () => {
  describe(ingestedNumber, () => {
    const source = numberSource(1000);

    it("writes the arithmetic of 12 onto its row", () => {
      const { row, tags } = ingestedNumber(12, source);

      expect(row).toMatchObject({
        aliquotSum: "16",
        divisorCount: 6,
        divisorSum: "28",
        value: "12",
      });
      expect(tags.size).toBeGreaterThan(0);
    });

    it("leaves the length null and tags an open sequence unresolved", () => {
      const { row, tags } = ingestedNumber(276, source);

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("unresolved")).toBe(true);
    });

    it("shows the fate of a sequence known to end past the limit", () => {
      const { row, tags } = ingestedNumber(840, source);

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("terminates")).toBe(true);
    });

    it("counts the steps of a sequence that ends within the limit", () => {
      const { row, tags } = ingestedNumber(25, source);

      expect(row.aliquotLength).toBe(1);
      expect(tags.has("aspiring")).toBe(true);
    });
  });

  describe(numberRows, () => {
    it("builds one number per value of the chunk, with its edges", () => {
      const rows = numberRows(numberSource(12), 11, 12);

      expect(rows.numbers.map(({ row }) => row.value)).toStrictEqual([
        "11",
        "12",
      ]);
      expect(rows.divisorEdges).toContainEqual({ source: "6", target: "12" });
      expect(rows.aliquotEdges).toContainEqual({
        kind: "aliquot",
        source: "12",
        target: "16",
      });
    });

    it("gives 1 to 10,000 the same rows, tags and edges in any chunks", () => {
      const source = numberSource(10_000);

      expect(
        digestOf([
          numberRows(source, 1, 3000),
          numberRows(source, 3001, 10_000),
        ]),
      ).toBe(DIGEST_TO_10000);
    });
  });

  describe(numberTagsOf, () => {
    const { numbers } = numberRows(numberSource(6), 1, 6);
    const last = numbers.slice(-1);

    it("writes one row per tag a number carries", () => {
      const tags = [...(last[0]?.tags ?? [])];
      const ids = new Map(tags.map((tag) => [tag, `${tag}-id`]));

      expect(numberTagsOf(last, ids)).toStrictEqual(
        tags.map((tag) => ({ tagId: `${tag}-id`, value: "6" })),
      );
    });

    it("refuses a tag the catalog has no row for", () => {
      expect(() => numberTagsOf(last, new Map())).toThrow(
        "The catalog has no row for",
      );
    });
  });

  describe(divisorEdgesOf, () => {
    const { range } = numberSource(12);

    it("writes one edge from n / p to n for each distinct prime p", () => {
      expect(divisorEdgesOf(12, range)).toStrictEqual([
        { source: "6", target: "12" },
        { source: "4", target: "12" },
      ]);
    });

    it("writes none for 1", () => {
      expect(divisorEdgesOf(1, range)).toStrictEqual([]);
    });
  });

  describe(aliquotEdgesOf, () => {
    const { range } = numberSource(12);

    it("writes both kinds for a composite", () => {
      expect(aliquotEdgesOf(12, range)).toHaveLength(2);
    });

    it("skips the quasi-aliquot edge of a prime, whose quasi sum is 0", () => {
      expect(aliquotEdgesOf(2, range)).toStrictEqual([
        { kind: "aliquot", source: "2", target: "1" },
      ]);
    });

    it("gives 1 no edge, since its aliquot sum is 0 and its quasi sum is -1", () => {
      expect(aliquotEdgesOf(1, range)).toStrictEqual([]);
    });
  });

  describe(syncChunkSql, () => {
    it("updates the other columns of a changed row", () => {
      expect(syncChunkSql(NUMBERS_TABLE)).toContain(
        "on conflict (value) do update set abundancy = excluded.abundancy",
      );
    });

    it("leaves a row that is all key as it is", () => {
      expect(syncChunkSql(NUMBER_TAGS_TABLE)).toContain(
        "on conflict (value, tag_id) do nothing",
      );
    });
  });
});
