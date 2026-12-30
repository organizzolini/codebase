import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BARE_ATTRIBUTE } from "../../../query-bar/query-bar.constants";

import { useShownColumns } from "./use-shown-columns";

import type { Attribute } from "../../../query-bar/components/attribute-menu/attribute-menu.types";

/** An attribute under the one root. */
function toAttribute(slug: string, given: Partial<Attribute> = {}): Attribute {
  return {
    ...BARE_ATTRIBUTE,
    isGroupable: true,
    name: slug,
    parents: [{ order: 0, slug: "all" }],
    slug,
    ...given,
  };
}

const ATTRIBUTES = [
  { ...BARE_ATTRIBUTE, name: "All", slug: "all" },
  toAttribute("box", { properties: ["label", "size"] }),
  toAttribute("label", { properties: ["town"] }),
  toAttribute("size", { isGroupable: false }),
  toAttribute("town", { isGroupable: false, properties: null }),
  toAttribute("color", { properties: [] }),
];
const COLUMNS = ["item", "box", "label", "size", "town", "color"].map(
  (slug) => ({ name: slug, slug }),
);

const { toShownColumns } = renderHook(() => useShownColumns()).result.current;

describe(useShownColumns, () => {
  it.each([
    ["no facet", [], ["item", "box", "label", "size", "town", "color"]],
    ["a facet with no properties", ["color"], COLUMNS.map(({ slug }) => slug)],
    ["an unknown facet", ["gone"], COLUMNS.map(({ slug }) => slug)],
    ["a facet that lists some", ["label"], ["item", "box", "size", "color"]],
    [
      "a facet of another's property",
      ["color", "box"],
      ["item", "town", "color"],
    ],
    ["both facets", ["label", "box"], ["item", "color"]],
    [
      "a facet that is a property alone",
      ["town"],
      ["item", "box", "label", "size", "color"],
    ],
    ["a root, as its attributes", ["all"], ["item", "color"]],
  ])("under %s, keeps what no heading shows", (_what, facets, kept) => {
    expect(
      toShownColumns(COLUMNS, facets, ATTRIBUTES).map(({ slug }) => slug),
    ).toStrictEqual(kept);
  });
});
