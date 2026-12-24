import { describe, expect, it, vi } from "vitest";

import {
  attributeOf,
  badInput,
  linksToSql,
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
  parentId: null,
  slug: "rows",
};
const FOURS: NamedAttribute = { ...ROWS, id: "4", parentId: "r" };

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

  it("refuses an unknown slug, naming it", () => {
    expect(() => attributeOf(CATALOG, "nope", "value")).toThrow(
      "No value is named nope.",
    );
    expect(() => attributeOf(CATALOG, "nope")).toThrow(
      "No attribute is named nope.",
    );
  });

  it("keeps links to a value by its id and a field by its values'", () => {
    const bind = vi.fn<(id: string) => string>((id) => `$${id}`);

    expect(linksToSql(bind, "a", [FOURS, ROWS])).toBe(
      `(a = $4 or a in (select id from attributes where parent_id = $r))`,
    );
    expect(linksToSql(bind, "a", [])).toBe("(false)");
  });
});
