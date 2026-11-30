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
  it("lists the whole tree, with the chip's values picked", () => {
    const menu = createFacetMenu(ITEMS, {
      defaultExpanded: ["body"],
      onPick: () => {},
      value: ["sign"],
    });

    expect(menu.items).toBe(ITEMS);
    expect(menu.value).toStrictEqual(["sign"]);
    expect(menu.defaultExpanded).toStrictEqual(["body"]);
  });

  it("opens the branches above the picked row", () => {
    const menu = createFacetMenu(ITEMS, {
      onPick: () => {},
      value: ["planet"],
    });

    expect(menu.defaultExpanded).toStrictEqual(["body"]);
  });

  it("hands on the row newly picked", () => {
    const onPick = vi.fn<(picked: string) => void>();
    const menu = createFacetMenu(ITEMS, { onPick, value: ["sign"] });

    menu.onValueChange(["sign", "planet"]);

    expect(onPick).toHaveBeenCalledExactlyOnceWith("planet");
  });

  it("hands on nothing when the row picked is cleared", () => {
    const onPick = vi.fn<(picked: string) => void>();
    const menu = createFacetMenu(ITEMS, { onPick, value: ["sign"] });

    menu.onValueChange([]);

    expect(onPick).not.toHaveBeenCalled();
  });
});
