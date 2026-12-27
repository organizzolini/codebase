import { describe, expect, it } from "vitest";

import {
  API_ATTRIBUTES,
  toApiAttribute,
} from "../../../testing/meanderaw-attributes";

import {
  toQueryCatalog,
  validateMeandersSearch,
} from "./meanders-page.utilities";

const CATALOG = toQueryCatalog(API_ATTRIBUTES);

describe("the meanders page's utilities", () => {
  describe(toQueryCatalog, () => {
    /** The catalog's row of a slug. */
    const find = (slug: string): unknown =>
      CATALOG.attributes.find((attribute) => attribute.slug === slug);

    it("lists the roots, attributes and categories' values as the API does", () => {
      expect(find("rows")).toStrictEqual(
        API_ATTRIBUTES.attributes.find(({ slug }) => slug === "rows"),
      );
      expect(CATALOG.attributes.map(({ slug }) => slug)).toStrictEqual([
        "size",
        "rows",
        "columns",
        "patterns",
        "pattern",
        "comb",
        "arcade",
        "trait",
        "closed-loop",
        "lines",
        "dot-count",
        "pieces",
        "unseen",
      ]);
    });

    it("lists no number's values, which are typed, as a count's are", () => {
      expect(
        ["rows-3", "rows-4", "columns-2", "dot-count-2"].map((slug) =>
          find(slug),
        ),
      ).toStrictEqual([undefined, undefined, undefined, undefined]);
    });

    it("offers no value to Select, whatever the API flags", () => {
      expect(find("arcade")).toMatchObject({
        count: 1234,
        isSelectable: false,
        link: "https://example.org/arcade",
        name: "Arcade",
        note: "Loops and forks.",
      });
    });

    it("takes the defaults from the API's flags", () => {
      expect(CATALOG.defaults).toStrictEqual({
        grouping: { levels: ["pattern"] },
        selecting: { attributes: ["rows", "columns", "pattern"] },
        sorting: {
          levels: [
            { field: "rows", order: "ASCENDING" },
            { field: "columns", order: "ASCENDING" },
          ],
        },
      });
    });

    it("defaults to no root", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({
            isSelectingDefault: true,
            slug: "size",
            valueType: null,
          }),
          toApiAttribute({ slug: "rows" }),
        ],
      });

      expect(catalog.defaults.selecting.attributes).toStrictEqual([]);
    });

    it("carries the API's limits, a sorting's reach among them", () => {
      expect(CATALOG.limits).toStrictEqual(API_ATTRIBUTES.limits);
      expect(CATALOG.limits?.sortingAttributes).toBe(2);
    });
  });

  describe(validateMeandersSearch, () => {
    it("reads nothing as cards with no query", () => {
      expect(validateMeandersSearch({})).toStrictEqual({
        display: [],
        layout: "list",
      });
    });

    it("reads back what the page writes", () => {
      const written = {
        display: ["repeats-3"],
        filtering: {
          rules: [{ field: "rows", operator: "IS", values: ["3"] }],
        },
        grouping: { levels: [] },
        layout: "table",
        viewing: { view: "arcade" },
      } as const;

      expect(validateMeandersSearch({ ...written })).toStrictEqual(written);
    });
  });
});
