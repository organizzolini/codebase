import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupTags } from "../../../../../use-event-groups/hooks/use-group-tags/use-group-tags";

import { useTagSplit } from "./use-tag-split";

describe(useTagSplit, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useGroupTags());
    const { result } = renderHook(() =>
      useTagSplit({ listLeafIds: dependency0.current.listLeafIds }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "isTagGroupable",
      "splitTag",
    ]);
  });
});
