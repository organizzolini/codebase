import { describe, expect, it } from "vitest";

import {
  createRangeContext,
  DEFAULT_SEQUENCE_CAPS,
  follow,
  followWithExceptions,
} from "@codebase/enumerrans-core";

import {
  aliquotEdgesOf,
  divisorEdgesOf,
  fateOf,
  ingestedNumber,
  numberRows,
  numberTagsOf,
} from "./numbers-ingest.utilities";

const SMALL_CAPS = { maxSteps: 2, maxValue: 1000n };

describe("numbers ingest utilities", () => {
  describe(fateOf, () => {
    it("applies the known exceptions under the default caps", () => {
      expect(fateOf(6n, "aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual(
        followWithExceptions(6n, "aliquot"),
      );
    });

    it("applies the known exceptions to a copy of the default caps, which equals them by value", () => {
      const copy = { ...DEFAULT_SEQUENCE_CAPS };

      expect(fateOf(840n, "aliquot", copy).tag).toBe("terminates");
    });

    it("follows the sequence under caps other than the default", () => {
      expect(fateOf(12n, "aliquot", SMALL_CAPS)).toStrictEqual(
        follow(12n, "aliquot", SMALL_CAPS),
      );
    });
  });

  describe(ingestedNumber, () => {
    it("writes the arithmetic of 12 onto its row", () => {
      const { row, tags } = ingestedNumber(
        12,
        createRangeContext(12),
        DEFAULT_SEQUENCE_CAPS,
      );

      expect(row).toMatchObject({
        aliquotSum: "16",
        divisorCount: 6,
        divisorSum: "28",
        value: "12",
      });
      expect(tags.size).toBeGreaterThan(0);
    });

    it("leaves the length null and tags the sequence unresolved when a cap ends it", () => {
      const { row, tags } = ingestedNumber(
        12,
        createRangeContext(12),
        SMALL_CAPS,
      );

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("unresolved")).toBe(true);
    });

    it("counts the steps of an uncapped sequence", () => {
      const { row } = ingestedNumber(
        6,
        createRangeContext(6),
        DEFAULT_SEQUENCE_CAPS,
      );

      expect(row.aliquotLength).not.toBeNull();
    });
  });

  describe(numberRows, () => {
    it("builds one number per value, with edges, under the caps", () => {
      const rows = numberRows(12, DEFAULT_SEQUENCE_CAPS);

      expect(rows.numbers).toHaveLength(12);
      expect(rows.divisorEdges).toContainEqual({ source: "6", target: "12" });
      expect(rows.aliquotEdges).toContainEqual({
        kind: "aliquot",
        source: "12",
        target: "16",
      });
    });

    it("passes small caps through to every number's row", () => {
      const rows = numberRows(12, SMALL_CAPS);
      const twelve = rows.numbers.find(({ row }) => row.value === "12");

      expect(twelve?.row.aliquotLength).toBeNull();
    });
  });

  describe(numberTagsOf, () => {
    const { numbers } = numberRows(6, DEFAULT_SEQUENCE_CAPS);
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
