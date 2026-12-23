import { describe, expect, it } from "vitest";

import { createRangeContext, sequenceFates } from "@codebase/enumerrans-core";

import {
  aliquotEdgesOf,
  divisorEdgesOf,
  ingestedNumber,
  numberRows,
  numberTagsOf,
} from "./numbers-ingest.utilities";

describe("numbers ingest utilities", () => {
  describe(ingestedNumber, () => {
    it("writes the arithmetic of 12 onto its row", () => {
      const { row, tags } = ingestedNumber(
        12,
        createRangeContext(12),
        sequenceFates(12),
      );

      expect(row).toMatchObject({
        aliquotSum: "16",
        divisorCount: 6,
        divisorSum: "28",
        value: "12",
      });
      expect(tags.size).toBeGreaterThan(0);
    });

    it("leaves the length null and tags an open sequence unresolved", () => {
      const { row, tags } = ingestedNumber(
        276,
        createRangeContext(276),
        sequenceFates(276),
      );

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("unresolved")).toBe(true);
    });

    it("counts the steps of a sequence that ends within the limit", () => {
      const { row, tags } = ingestedNumber(
        25,
        createRangeContext(25),
        sequenceFates(25),
      );

      expect(row.aliquotLength).toBe(1);
      expect(tags.has("aspiring")).toBe(true);
    });
  });

  describe(numberRows, () => {
    it("builds one number per value, with edges", () => {
      const rows = numberRows(12);

      expect(rows.numbers).toHaveLength(12);
      expect(rows.divisorEdges).toContainEqual({ source: "6", target: "12" });
      expect(rows.aliquotEdges).toContainEqual({
        kind: "aliquot",
        source: "12",
        target: "16",
      });
    });
  });

  describe(numberTagsOf, () => {
    const { numbers } = numberRows(6);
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
    it("writes one edge from n / p to n for each distinct prime p", () => {
      expect(divisorEdgesOf(12n)).toStrictEqual([
        { source: "6", target: "12" },
        { source: "4", target: "12" },
      ]);
    });

    it("writes none for 1", () => {
      expect(divisorEdgesOf(1n)).toStrictEqual([]);
    });
  });

  describe(aliquotEdgesOf, () => {
    it("writes both kinds for a composite", () => {
      expect(aliquotEdgesOf(12n)).toHaveLength(2);
    });

    it("skips the quasi-aliquot edge of a prime, whose quasi sum is 0", () => {
      expect(aliquotEdgesOf(2n)).toStrictEqual([
        { kind: "aliquot", source: "2", target: "1" },
      ]);
    });

    it("gives 1 no edge, since its aliquot sum is 0 and its quasi sum is -1", () => {
      expect(aliquotEdgesOf(1n)).toStrictEqual([]);
    });
  });
});
