import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuPress } from "./use-query-menu-press";

import type { CascaderNode } from "@codebase/presentation";

const PHASE: CascaderNode = {
  children: [
    { label: "New", value: "new" },
    { label: "Full", value: "full" },
  ],
  label: "Phase",
  value: "phase",
};
const ITEMS: CascaderNode[] = [PHASE];

describe(useQueryMenuPress, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuPress());

    expect(result.current).toStrictEqual({
      createPressHandlers: expect.any(Function),
      createTagPickModel: expect.any(Function),
      keepParentPicks: expect.any(Function),
      listBranchRelations: expect.any(Function),
      toBoxState: expect.any(Function),
      toggleParentBox: expect.any(Function),
      toPickModel: expect.any(Function),
      toRowItems: expect.any(Function),
      toSharedProperties: expect.any(Function),
    });
  });

  it("puts back the earlier pick of a parent that a press dropped", () => {
    const { keepParentPicks } = renderHook(() => useQueryMenuPress()).result
      .current;

    expect(keepParentPicks(["new"], ["phase", "new"], ITEMS)).toStrictEqual([
      "new",
      "phase",
    ]);
    expect(keepParentPicks(["new"], ["full"], ITEMS)).toStrictEqual(["new"]);
  });

  it("makes each box its own tag, so a press ticks only that row", () => {
    const { createTagPickModel } = renderHook(() => useQueryMenuPress()).result
      .current;
    const model = createTagPickModel({
      canPick: (node) => node.value !== "phase",
      value: ["new"],
    });

    expect(model.shown).toStrictEqual(["new"]);
    expect(model.settle(["new", "full"])).toStrictEqual(["new", "full"]);
    expect(model.isOffered(PHASE)).toBe(false);
  });

  it("reads picks as leaves, and hands the settled picks on", () => {
    const { createPressHandlers, toPickModel } = renderHook(() =>
      useQueryMenuPress(),
    ).result.current;
    const model = toPickModel(ITEMS, {
      branchBoxes: true,
      branchTags: false,
      cascade: true,
      selectable: undefined,
      value: ["new"],
    });
    const onValueChange = vi.fn();
    const { handleValueChange } = createPressHandlers({
      items: ITEMS,
      model,
      onValueChange,
      parentBoxes: false,
      value: ["new"],
    });

    handleValueChange(["new", "phase"]);

    expect(onValueChange).toHaveBeenCalledWith(["new", "full"]);
  });

  it("keeps a parent's pick when its box is its own", () => {
    const { toPickModel } = renderHook(() => useQueryMenuPress()).result
      .current;
    const model = toPickModel(ITEMS, {
      branchBoxes: false,
      branchTags: false,
      cascade: true,
      parentBoxes: true,
      selectable: undefined,
      value: [],
    });

    expect(typeof model.selectable).toBe("function");
  });

  it("gives every cascader of the list its search and fixed settings", () => {
    const { toSharedProperties } = renderHook(() => useQueryMenuPress()).result
      .current;
    const setQuery = vi.fn();
    const shared = toSharedProperties({
      current: ["a"],
      defaultExpanded: undefined,
      expanded: undefined,
      indicator: true,
      mode: "tree",
      onExpandedChange: undefined,
      query: "x",
      setQuery,
      update: vi.fn(),
    });

    expect(shared).toMatchObject({
      expanded: ["a"],
      indicator: true,
      inline: true,
      inputValue: "x",
      open: true,
      searchScope: "deep",
    });
  });
});
