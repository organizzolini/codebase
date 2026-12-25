import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import { API_ATTRIBUTES } from "../../../testing/meanderaw-attributes";

import {
  describeFailure,
  readRepeats,
  toApiQuery,
  toDisplay,
  toQueryCatalog,
  toUnknownError,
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

    it("requires rows, 4 unless the reader says otherwise", () => {
      expect(CATALOG.attributes[0]?.required).toStrictEqual({
        rule: { field: "rows", operator: "IS", values: ["rows-4"] },
      });
    });

    it("greys out an attribute no meander has, with a count of 0", () => {
      expect(CATALOG.attributes[3]).toMatchObject({
        category: "Measures",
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
          rules: [{ field: "rows", operator: "IS", values: ["rows-3"] }],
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
