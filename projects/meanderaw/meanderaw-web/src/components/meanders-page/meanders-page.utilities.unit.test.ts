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
  toUnknownError,
  toViewAttribute,
  validateMeandersSearch,
} from "./meanders-page.utilities";

const CATALOG = toQueryCatalog(API_ATTRIBUTES);

describe("the meanders page's utilities", () => {
  describe(toQueryCatalog, () => {
    it("lists each field once, its values as its options", () => {
      expect(CATALOG.attributes.map(({ slug }) => slug)).toStrictEqual([
        "rows",
        "columns",
        "pattern",
        "unseen",
      ]);
      expect(CATALOG.attributes[2]?.discrete?.options).toStrictEqual([
        {
          keywords: ["Pattern"],
          links: [{ href: "https://example.org/arcade", label: "Reference" }],
          name: "Arcade",
          note: "1,234 meanders. Loops and forks.",
          slug: "arcade",
        },
        {
          keywords: ["Pattern"],
          links: [],
          name: "Comb",
          note: "1 meander",
          slug: "comb",
        },
      ]);
    });

    it("lists a number's options as its numbers", () => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({ slug: "a" }),
          toApiValue("a", 1, { name: "1/8", slug: "a-0-125", value: 0.125 }),
          toApiValue("a", 2, { slug: "a-4", value: 4 }),
        ],
      });

      expect(
        catalog.attributes[0]?.discrete?.options?.map(({ name, slug }) => [
          slug,
          name,
        ]),
      ).toStrictEqual([
        ["0.125", "0.125"],
        ["4", "4"],
      ]);
    });

    it("requires rows, 4 unless the reader says otherwise", () => {
      expect(CATALOG.attributes[0]?.required).toStrictEqual({
        rule: { field: "rows", operator: "IS", values: ["4"] },
      });
    });

    it.each([
      [
        "the API's default filter",
        { isFilteringRequired: true },
        { operator: "IS" as const, values: ["a-2"] },
        { rule: { field: "a", operator: "IS", values: ["a-2"] } },
      ],
      [
        "nothing where the filter is not required",
        {},
        { operator: "IS" as const, values: ["a-2"] },
        undefined,
      ],
      [
        "nothing where there is no default",
        { isFilteringRequired: true },
        null,
        undefined,
      ],
    ])("starts a filter at %s", (_case, flags, defaultFilter, required) => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [
          toApiAttribute({ ...flags, defaultFilter, slug: "a" }),
          toApiValue("a", 1, { slug: "a-1", value: 4 }),
          toApiValue("a", 2, { slug: "a-2" }),
        ],
      });

      expect(catalog.attributes[0]?.required).toStrictEqual(required);
    });

    it.each([
      [{ isFilterable: false }, ["group", "select", "sort"]],
      [{ isGroupable: false }, ["filter", "select", "sort"]],
      [{ isSelectable: null }, ["filter", "group", "sort"]],
      [{ isSortable: false }, ["filter", "group", "select"]],
    ])("offers the strips the flags %j leave", (flags, strips) => {
      const catalog = toQueryCatalog({
        ...API_ATTRIBUTES,
        attributes: [toApiAttribute({ ...flags, slug: "a" })],
      });

      expect(catalog.attributes[0]?.strips).toStrictEqual(strips);
    });

    it("greys out an attribute no meander has, with a count of 0", () => {
      expect(CATALOG.attributes[3]).toMatchObject({
        category: "Pieces",
        disabled: true,
        note: "0 meanders",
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

    it("carries the API's limits", () => {
      expect(CATALOG.limits).toStrictEqual(API_ATTRIBUTES.limits);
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

  it("counts a value the API gives no count as 0, greyed if disabled", () => {
    const catalog = toQueryCatalog({
      ...API_ATTRIBUTES,
      attributes: [
        toApiAttribute({ slug: "pattern" }),
        toApiValue("pattern", 1, {
          count: null,
          isDisabled: true,
          slug: "none",
        }),
      ],
    });

    expect(catalog.attributes[0]?.discrete?.options?.[0]).toMatchObject({
      disabled: true,
      note: "0 meanders",
    });
  });

  it("heads each attribute by its root's name, or nothing", () => {
    expect(CATALOG.attributes.map(({ category }) => category)).toStrictEqual([
      "Size",
      "Size",
      undefined,
      "Pieces",
    ]);
  });

  it("reads an attribute by its value type, so no root is offered", () => {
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

    expect(catalog.attributes.map(({ slug }) => slug)).toStrictEqual(["rows"]);
    expect(catalog.defaults.selecting.attributes).toStrictEqual([]);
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
