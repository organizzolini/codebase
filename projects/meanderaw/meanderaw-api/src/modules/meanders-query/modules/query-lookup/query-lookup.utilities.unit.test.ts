import { describe, expect, it, vi } from "vitest";

import { SortOrder } from "@codebase/interface";

import {
  attributeOf,
  badInput,
  expandedQuery,
  headingNumber,
  headingSlug,
  namesSql,
  notFound,
} from "./query-lookup.utilities";

import type { AttributeCatalog, NamedAttribute } from "./query-lookup.types";

const ROWS: NamedAttribute = {
  id: "r",
  isFilterable: true,
  isGroupable: true,
  isRequired: true,
  isSelectable: true,
  isSortable: true,
  level: "attribute",
  name: "Rows",
  note: null,
  parentId: null,
  slug: "rows",
  valueType: null,
};
const FOURS: NamedAttribute = {
  ...ROWS,
  id: "4",
  level: "value",
  parentId: "r",
};

const CATALOG: AttributeCatalog = {
  bySlug: new Map([["rows", ROWS]]),
  required: [ROWS],
};

describe("query lookup utilities", () => {
  it("carries the message and BAD_USER_INPUT", () => {
    const error = badInput("No.");

    expect(error.message).toBe("No.");
    expect(error.extensions["code"]).toBe("BAD_USER_INPUT");
  });

  it("names the slug with NOT_FOUND", () => {
    const error = notFound("nope", "value");

    expect(error.message).toBe("No value is named nope.");
    expect(error.extensions["code"]).toBe("NOT_FOUND");
  });

  it("returns the attribute of a slug", () => {
    expect(attributeOf(CATALOG, "rows")).toBe(ROWS);
  });

  it("reads an attribute by its level, under a parent or not", () => {
    const bind = vi.fn<(id: string) => string>((id) => `$${id}`);
    const rooted = { ...ROWS, parentId: "size" };

    expect(namesSql(bind, [rooted, FOURS])).toBe(`(parent_id = $r or id = $4)`);
  });

  it("writes a number as a heading's slug, and reads it back", () => {
    expect(headingSlug(4)).toBe("4");
    expect(headingSlug(0.125)).toBe("0-125");
    expect(headingNumber("0-125")).toBe(0.125);
    expect(headingNumber("4")).toBe(4);
    expect(headingNumber("rows-4")).toBeUndefined();
    // More digits than a number holds.
    expect(headingNumber("9".repeat(400))).toBeUndefined();
  });

  const field = (
    slug: string,
    overrides: Partial<NamedAttribute> = {},
  ): NamedAttribute => ({ ...ROWS, id: slug, slug, ...overrides });
  /** A root heading three fields, one of each only groupable or sortable. */
  const ROOTED: AttributeCatalog = {
    bySlug: new Map(
      [
        field("size", { level: "root" }),
        field("width", { isSortable: false, parentId: "size" }),
        field("height", { isGroupable: false, parentId: "size" }),
        field("area", { parentId: "size" }),
        // Under a root not read, so no root itself.
        field("trait", { parentId: "unread" }),
        field("loop", { level: "value", parentId: "trait" }),
      ].map((attribute) => [attribute.slug, attribute]),
    ),
    required: [],
  };

  it("writes a root's groupable and sortable fields in its place", () => {
    expect(
      expandedQuery(
        {
          grouping: { levels: ["trait", "size"] },
          path: ["trait/loop"],
          sorting: { levels: [{ field: "size", order: SortOrder.DESCENDING }] },
        },
        ROOTED,
      ),
    ).toStrictEqual({
      grouping: { levels: ["trait", "width", "area"] },
      path: ["trait/loop"],
      sorting: {
        levels: [
          { field: "height", order: SortOrder.DESCENDING },
          { field: "area", order: SortOrder.DESCENDING },
        ],
      },
    });
  });

  it("sorts by each field once, in its first place", () => {
    const levels = ["area", "size"].map((slug) => ({
      field: slug,
      order: SortOrder.ASCENDING,
    }));

    expect(expandedQuery({ sorting: { levels } }, ROOTED)).toStrictEqual({
      sorting: {
        levels: [
          { field: "area", order: SortOrder.ASCENDING },
          { field: "height", order: SortOrder.ASCENDING },
        ],
      },
    });
  });

  it("leaves levels naming no root as they are, repeats and all", () => {
    const levels = ["trait", "trait", "nope"];

    expect(expandedQuery({ grouping: { levels } }, ROOTED)).toStrictEqual({
      grouping: { levels },
    });
  });
});
