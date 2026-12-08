import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryMenuTree } from "./use-query-menu-tree";

import type { CascaderNode } from "@codebase/presentation";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Ascending", value: "name:asc" },
      { label: "Descending", value: "name:desc" },
    ],
    label: "Name",
    value: "name",
  },
];

describe(useQueryMenuTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuTree());

    expect(result.current).toStrictEqual({
      ...result.current,
      keepKey: expect.any(Function),
    });
    expect({
      boxes: typeof result.current.keepKey,
      items: typeof result.current.findAncestorValues,
      keys: typeof result.current.closeParentOnLeft,
      picks: typeof result.current.toPickModel,
    }).toStrictEqual({
      boxes: "function",
      items: "function",
      keys: "function",
      picks: "function",
    });
  });

  it("reads the rows above a pick and settles it through the same hook", () => {
    const { result } = renderHook(() => useQueryMenuTree());
    const model = result.current.toPickModel(ITEMS, {
      branchBoxes: undefined,
      branchTags: undefined,
      cascade: false,
      selectable: undefined,
      value: ["name:asc"],
    });

    expect(
      result.current.findAncestorValues(ITEMS, ["name:asc"]),
    ).toStrictEqual(["name"]);
    expect(model.shown).toStrictEqual(["name:asc"]);
  });
});
