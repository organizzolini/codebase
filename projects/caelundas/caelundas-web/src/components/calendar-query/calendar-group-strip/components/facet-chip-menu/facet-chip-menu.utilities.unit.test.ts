import { describe, expect, it, vi } from "vitest";

import { createFacetMenu } from "./facet-chip-menu.utilities";

import type { CascaderNode } from "@codebase/presentation";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Planet", value: "planet" },
      { label: "Point", value: "point" },
    ],
    label: "Body",
    value: "body",
  },
  { label: "Sign", value: "sign" },
];

describe(createFacetMenu, () => {
  it("lists the tags beneath the facet's row", () => {
    const menu = createFacetMenu(ITEMS, "body", {
      onChange: () => {},
      value: [],
    });

    expect(menu?.items.map((item) => item.value)).toStrictEqual([
      "planet",
      "point",
    ]);
  });

  it("offers no menu for a facet with nothing beneath it, or one the list lacks", () => {
    const context = { onChange: () => {}, value: [] };

    expect(createFacetMenu(ITEMS, "sign", context)).toBeUndefined();
    expect(createFacetMenu(ITEMS, "missing", context)).toBeUndefined();
  });

  it("hands on a pick with the values the menu does not list, each once", () => {
    const onChange = vi.fn<(next: string[]) => void>();
    const menu = createFacetMenu(ITEMS, "body", {
      onChange,
      value: ["body", "sign"],
    });

    menu?.onValueChange(["planet", "body", "sign"]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith([
      "planet",
      "body",
      "sign",
    ]);
  });
});
