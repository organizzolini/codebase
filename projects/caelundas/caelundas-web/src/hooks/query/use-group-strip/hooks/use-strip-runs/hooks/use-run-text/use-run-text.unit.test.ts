import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupTags } from "../../../../../use-event-groups/hooks/use-group-tags/use-group-tags";
import { useRunNodes } from "../use-run-nodes/use-run-nodes";

import { useRunText } from "./use-run-text";

describe(useRunText, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useRunNodes());
    const { result: dependency1 } = renderHook(() => useRunNodes());
    const { result: dependency2 } = renderHook(() => useGroupTags());
    const { result } = renderHook(() =>
      useRunText({
        collectRunTags: dependency1.current.collectRunTags,
        findRunNodes: dependency0.current.findRunNodes,
        summarizeTags: dependency2.current.summarizeTags,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "iconGroupRun",
      "pathGroupRun",
    ]);
  });
});
