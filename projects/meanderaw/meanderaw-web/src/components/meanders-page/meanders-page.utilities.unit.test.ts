import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";
import { ApiError } from "@codebase/presentation";

import { meanderawApi } from "../../../testing/meanderaw-api";
import {
  API_ATTRIBUTES,
  toApiAttribute,
  toApiValue,
} from "../../../testing/meanderaw-attributes";
import {
  LevelDocument,
  MeanderRowsDocument,
} from "../../graphql/generated/operations";

import {
  describeFailure,
  readLevel,
  readRepeats,
  readRows,
  toApiQuery,
  toDisplay,
  toQueryCatalog,
  toResultsShape,
  toUnknownError,
  toViewAttribute,
  toViews,
  validateMeandersSearch,
} from "./meanders-page.utilities";

import type { QueryState } from "@codebase/presentation";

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

  describe(toApiQuery, () => {
    it("writes a chosen fraction's heading as its slug, which holds no dot", () => {
      expect(
        toApiQuery(
          {
            display: [],
            grouping: { filters: ["density/0.125"], levels: ["density"] },
            layout: "list",
          },
          [],
        ).grouping,
      ).toStrictEqual({ filters: ["density/0-125"], levels: ["density"] });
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

  describe(toApiQuery, () => {
    it("never sends viewing, nor a slice with no levels", () => {
      expect(
        toApiQuery(
          {
            display: ["repeats-3"],
            grouping: { levels: [] },
            layout: "table",
            sorting: { levels: [] },
            viewing: { view: "arcade" },
          },
          [],
        ),
      ).toStrictEqual({ pagination: { page: 1, size: 50 } });
    });

    it("names the opened heading's path", () => {
      expect(
        toApiQuery(
          {
            display: [],
            grouping: { levels: ["pattern"] },
            layout: "list",
          },
          ["pattern/arcade"],
        ),
      ).toStrictEqual({
        grouping: { levels: ["pattern"] },
        pagination: { page: 1, size: 50 },
        path: ["pattern/arcade"],
      });
    });
  });

  describe(toUnknownError, () => {
    it("accepts what the catalog holds", () => {
      expect(
        toUnknownError(CATALOG, {
          display: [],
          layout: "list",
          viewing: { view: "arcade" },
        }),
      ).toBeUndefined();
    });

    it.each([
      [{ viewing: { view: "nope" } }, "No view is named nope."],
      [{ selecting: { attributes: ["nope"] } }, "No field is named nope."],
    ])("refuses a slug the catalog lacks", (query, message) => {
      expect(
        toUnknownError(CATALOG, { display: [], layout: "list", ...query }),
      ).toStrictEqual(new ApiError(message, "NOT_FOUND"));
    });
  });

  describe(toViews, () => {
    const viewed = (
      filtering: QueryState["filtering"],
    ): ReturnType<typeof toViews> =>
      toViews(CATALOG, {
        display: [],
        layout: "list",
        ...(filtering && { filtering }),
      });

    it("makes a view of each value of the grouped attribute, in its order", () => {
      expect(
        viewed(undefined).map(({ name, note, slug }) => [slug, name, note]),
      ).toStrictEqual([
        ["arcade", "Arcade", "1,234 meanders. Loops and forks."],
        ["comb", "Comb", "1 meander"],
      ]);
      expect(viewed(undefined)[0]?.links).toStrictEqual([
        { href: "https://example.org/arcade", label: "Reference" },
      ]);
    });

    it("replaces the viewed attribute's filter in place, keeping the rest", () => {
      const rows = { field: "rows", operator: "IS", values: ["3"] } as const;
      const comb = {
        field: "pattern",
        operator: "IS",
        values: ["comb"],
      } as const;
      const columns = {
        field: "columns",
        operator: "AT_LEAST",
        values: ["2"],
      } as const;

      expect(
        viewed({ rules: [rows, comb, columns] })[0]?.query?.filtering?.rules,
      ).toStrictEqual([
        rows,
        { field: "pattern", operator: "IS", values: ["arcade"] },
        columns,
      ]);
    });

    it("greys out a value no meander has, counting it 0", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({
            isGroupingDefault: true,
            slug: "pattern",
            valueType: "CATEGORY",
          }),
          toApiValue("pattern", 1, {
            count: null,
            isDisabled: true,
            slug: "none",
          }),
        ],
      });

      expect(
        toViews(catalog, { display: [], layout: "list" })[0],
      ).toMatchObject({ disabled: true, note: "0 meanders" });
    });
  });

  describe(toResultsShape, () => {
    it("counts a level for an attribute no meander has, as the API does", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({ slug: "size", valueType: null }),
          toApiAttribute({
            isDisabled: true,
            parents: [{ order: 1, slug: "size" }],
            slug: "rows",
          }),
          toApiAttribute({
            parents: [{ order: 2, slug: "size" }],
            slug: "columns",
          }),
        ],
      });

      expect(
        toResultsShape(catalog, {
          grouping: { levels: ["size"] },
          selecting: { attributes: [] },
        }).depth,
      ).toBe(2);
    });
  });

  describe(toViewAttribute, () => {
    it("is the attribute the page groups by unpicked", () => {
      expect(toViewAttribute(CATALOG)?.slug).toBe("pattern");
    });

    it("is none where the page groups by nothing", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [toApiAttribute({ slug: "pattern" })],
      });

      expect(toViewAttribute(catalog)).toBeUndefined();
      expect(
        toUnknownError(catalog, {
          display: [],
          layout: "list",
          viewing: { view: "arcade" },
        }),
      ).toStrictEqual(new ApiError("No view is named arcade.", "NOT_FOUND"));
    });
  });

  describe(describeFailure, () => {
    it.each(["NOT_FOUND", "BAD_USER_INPUT"])(
      "offers the way back from a refused query: %s",
      (code) => {
        expect(
          describeFailure(new ApiError("No.", code))?.action,
        ).toBeDefined();
      },
    );

    it("leaves any other failure as it is", () => {
      expect(describeFailure(new Error("No."))).toBeUndefined();
    });
  });

  describe("answers holding nothing", () => {
    const query = { display: [], layout: "list" } as const;

    it("reads no groups as no headings", async () => {
      serveGraphqlApi(
        meanderawApi.query(LevelDocument, () =>
          HttpResponse.json({ data: { meanders: { groups: null } } }),
        ),
      );

      await expect(readLevel(query, [])).resolves.toStrictEqual({
        headings: [],
        total: 0,
      });
    });

    it("reads no meanders as no rows", async () => {
      serveGraphqlApi(
        meanderawApi.query(MeanderRowsDocument, () =>
          HttpResponse.json({
            data: { meanders: { meanders: null, pageInfo: { total: 0 } } },
          }),
        ),
      );

      await expect(readRows(query, [])).resolves.toStrictEqual({
        rows: [],
        total: 0,
      });
    });
  });

  describe(readRepeats, () => {
    it.each([
      [[], 12],
      [["repeats-3"], 3],
      [["repeats-24"], 24],
      [["repeats-25"], 12],
      [["repeats-0"], 12],
      [["repeats-x"], 12],
    ])("reads %j as %i", (display, repeats) => {
      expect(readRepeats(display)).toBe(repeats);
    });
  });

  describe(toDisplay, () => {
    it("keeps the repeats in the link unless they are the default", () => {
      expect(toDisplay(["other", "repeats-3"], 4)).toStrictEqual([
        "other",
        "repeats-4",
      ]);
      expect(toDisplay(["repeats-3"], 12)).toStrictEqual([]);
    });
  });
});
