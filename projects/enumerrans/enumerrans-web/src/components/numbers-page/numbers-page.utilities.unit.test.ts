import { readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@codebase/presentation";

import { readApiQuery } from "../../../testing/api/api-query";
import { AttributesDocument } from "../../graphql/generated/operations";

import { queryApi, VIEWS } from "./numbers-page.constants";
import { validateNumbersSearch } from "./numbers-page.utilities";

/** Each attribute's strips, as enumerrans-api's snapshot test publishes them. */
const STRIPS = new Map(
  readFileSync(
    path.resolve(
      import.meta.dirname,
      "../../../../enumerrans-api/testing/attribute-strips.txt",
    ),
    "utf8",
  )
    .split("\n")
    .map((line) => {
      const [slug = "", ...strips] = line.split(" ");

      return [slug, strips] as const;
    }),
);

/** Answers the next fetch with a body. */
function answerWith(body: unknown): void {
  vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json(body));
}

describe("numbers-page utilities", () => {
  describe(queryApi, () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("returns the data of the answer", async () => {
      answerWith({ data: { attributes: "found" } });

      await expect(queryApi(AttributesDocument, {})).resolves.toStrictEqual({
        attributes: "found",
      });
    });

    it("throws a clear error when the answer holds no data", async () => {
      answerWith({ data: null });

      await expect(queryApi(AttributesDocument, {})).rejects.toThrow(
        "The API did not answer as expected (200).",
      );
    });

    it("throws the first error with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No slug." }],
      });

      await expect(queryApi(AttributesDocument, {})).rejects.toStrictEqual(
        new ApiError("No slug.", "NOT_FOUND", 200),
      );
    });
  });

  describe("the real views", () => {
    it.each(VIEWS.map((view) => [view.slug, view] as const))(
      "%s names only attributes the API offers for that use",
      (_slug, { query }) => {
        const uses = [
          ...(query?.filtering?.rules ?? []).flatMap(({ field, values }) => [
            [field, "filter"] as const,
            ...values.map((slug) => [slug, "filter"] as const),
          ]),
          ...(query?.grouping?.facets ?? []).map(
            (slug) => [slug, "group"] as const,
          ),
          ...(query?.selecting?.attributes ?? []).map(
            (slug) => [slug, "select"] as const,
          ),
          // `count` sorts headings by their size, and is no attribute.
          ...(query?.sorting?.facets ?? [])
            .filter(({ field }) => field !== "count")
            .map(({ field }) => [field, "sort"] as const),
        ];

        for (const [slug, strip] of uses) {
          expect(STRIPS.get(slug)).toContain(strip);
        }
      },
    );
  });

  // What each menu let a reader pick before the three levels, by what draws it now.
  describe("everything a reader could pick before", () => {
    const fields = [
      "divisor-count",
      "divisor-sum",
      "unitary-divisor-count",
      "unitary-divisor-sum",
      "bi-unitary-divisor-sum",
      "infinitary-divisor-sum",
      "abundancy",
      "abundancy-numerator",
      "abundancy-denominator",
      "aliquot-sum",
      "aliquot-length",
      "unitary-aliquot-sum",
      "quasi-aliquot-sum",
      "quasi-aliquot-length",
    ];
    /** Each former facet, by the attribute splitting it now. */
    const facets = {
      abundance: "abundance",
      abundant: "abundant-type",
      "aliquot-fate": "aliquot-fate",
      "chosen-divisors": "chosen-divisor-type",
      "divisor-averages": "divisor-average-type",
      "divisor-rich": "divisor-rich",
      "exact-ratio": "ratio-type",
      friendliness: "friendliness",
      "in-a-loop": "loop-type",
      "in-a-quasi-loop": "quasi-loop-type",
      "joins-a-loop": "loop-type",
      "joins-a-quasi-loop": "quasi-loop-type",
      magnitude: "magnitude",
      "multi-perfect": "exact-ratio-type",
      "near-misses": "near-miss-type",
      perfection: "perfection-type",
      primality: "primality",
      "quasi-abundance": "quasi-abundance",
      "quasi-aliquot-fate": "quasi-aliquot-fate",
      "quasi-touchability": "quasi-touchability",
      touchability: "touchability",
    };
    /** The tags that could be filtered by and are not disabled. */
    const picked = `magnitude-1-9 magnitude-10-99 magnitude-100-999
      magnitude-1000-9999 magnitude-10000-99999 magnitude-100000-999999
      magnitude-1000000-9999999
      unit prime mersenne-prime composite exact-ratio multi-perfect deficient
      perfect tri-perfect quad-perfect hemi-perfect near-misses almost-perfect
      near-perfect quasi-deficient chosen-divisors semi-perfect unitary-perfect
      bi-unitary-perfect infinitary-perfect divisor-averages harmonic sublime
      highly-composite superabundant colossally-abundant robin-violator friendly
      solitary friendliness-unknown abundant primitive-abundant weird terminates
      in-a-loop amicable sociable joins-a-loop aspiring socially-aspiring
      unresolved touchable untouchable quasi-abundant quasi-terminates
      in-a-quasi-loop betrothed quasi-sociable joins-a-quasi-loop
      quasi-socially-aspiring quasi-unresolved quasi-touchable
      quasi-untouchable`.split(/\s+/u);
    /** Former columns, but those now picked by values. */
    const columns = [
      "exact-ratio",
      "multi-perfect",
      "near-misses",
      "chosen-divisors",
      "divisor-averages",
      "abundant",
      "in-a-loop",
      "joins-a-loop",
      "in-a-quasi-loop",
      "joins-a-quasi-loop",
    ];
    it.each([
      ["filter", [...picked, ...fields]],
      ["group", Object.values(facets)],
      ["select", [...columns, ...fields]],
      ["sort", ["magnitude", "abundance", "quasi-abundance", ...fields]],
    ])("is still offered by %s", (strip, slugs) => {
      const missing = slugs.filter(
        (slug) => !STRIPS.get(slug)?.includes(strip),
      );

      expect(missing).toStrictEqual([]);
    });
  });

  describe(validateNumbersSearch, () => {
    it("falls back to the defaults for a search that holds nothing valid", () => {
      const search = validateNumbersSearch({
        display: "mean",
        grouping: 3,
        layout: 5,
        pagination: { page: 0, size: 50 },
      });

      expect(search).toMatchObject({ display: [], layout: "list" });
      expect(search.grouping).toBeUndefined();
      expect(search.pagination).toBeUndefined();
    });

    it("keeps a valid query whole", () => {
      const search = {
        display: ["mean"],
        filtering: {
          rules: [
            {
              field: "parity",
              negated: true,
              operator: "IS",
              values: ["even"],
            },
            { field: "digit-sum", operator: "BETWEEN", values: ["", "9"] },
          ],
        },
        grouping: { facets: ["parity"] },
        layout: "table",
        pagination: { page: 2, size: 25 },
        selecting: { attributes: ["digit-sum", "prime"] },
        sorting: { facets: [{ field: "digit-sum", order: "DESCENDING" }] },
        viewing: { view: "by-parity" },
      };

      expect(validateNumbersSearch(search)).toStrictEqual(search);
    });

    it("drops the filters and selection of a link in the old shape", () => {
      const search = validateNumbersSearch({
        filtering: { rules: [{ field: "digit-sum", start: 1 }] },
        layout: "table",
        selecting: { fields: ["digit-sum"], tags: [] },
      });

      expect(search.filtering).toBeUndefined();
      expect(search.selecting).toBeUndefined();
      expect(search.layout).toBe("table");
    });

    it.each([
      ["one bound", ["4"]],
      ["three bounds", ["1", "2", "3"]],
      ["text", ["abc", ""]],
      ["a space", [" ", "4"]],
      ["an exponent", ["1e3", ""]],
      ["hexadecimal", ["0x10", ""]],
      ["a number too large", ["9".repeat(400), ""]],
    ])("drops a range of %s alone, keeping the rest", (_name, values) => {
      const kept = { field: "parity", operator: "IS", values: ["even"] };
      const search = validateNumbersSearch({
        filtering: {
          rules: [{ field: "digit-sum", operator: "BETWEEN", values }, kept],
        },
        layout: "table",
      });

      expect(search.filtering).toStrictEqual({ rules: [kept] });
      expect(search.layout).toBe("table");
    });

    it("carries a range turned outside from the link to the API", async () => {
      const condition = {
        field: "digit-sum",
        operator: "BETWEEN",
        values: ["3", "5"],
      };
      const rule = { ...condition, negated: true };
      const search = validateNumbersSearch({
        filtering: { rules: [rule] },
      });

      expect(search.filtering).toStrictEqual({ rules: [rule] });
      await expect(
        readApiQuery(search).then((sent) => sent.filtering),
      ).resolves.toStrictEqual({
        root: { and: [{ not: { condition } }] },
      });
    });

    it("keeps a range of plain decimals, either side open", () => {
      const rules = [
        { field: "digit-sum", operator: "BETWEEN", values: ["-4.5", ""] },
        { field: "digit-sum", operator: "BETWEEN", values: ["", "9"] },
      ];

      expect(
        validateNumbersSearch({ filtering: { rules } }).filtering,
      ).toStrictEqual({ rules });
    });

    it("keeps the latest field sort and the latest count sort of a link", () => {
      const search = validateNumbersSearch({
        sorting: {
          facets: [
            { field: "digit-sum", order: "ASCENDING" },
            { field: "count", order: "ASCENDING" },
            { field: "value", order: "DESCENDING" },
            { field: "count", order: "DESCENDING" },
          ],
        },
      });

      expect(search.sorting?.facets).toStrictEqual([
        { field: "value", order: "DESCENDING" },
        { field: "count", order: "DESCENDING" },
      ]);
    });

    it("keeps the first open paths of a link over the budget", () => {
      const keys = Array.from({ length: 500 }, (_, index) => `a/${index}`);
      const search = validateNumbersSearch({
        open: Object.fromEntries(keys.map((key) => [key, 1])),
      });
      const kept = Object.keys(search.open ?? {});

      expect(kept.length).toBeLessThan(500);
      expect(kept).toStrictEqual(keys.slice(0, kept.length));
    });
  });
});
