import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupFields } from "../../../../../use-event-groups/hooks/use-group-fields/use-group-fields";
import { useGroupStrip } from "../../../../use-group-strip";
import { useStripItems } from "../../../use-strip-items/use-strip-items";
import { useRunSplice } from "../use-run-splice/use-run-splice";

import { useRunReplace } from "./use-run-replace";

describe(useRunReplace, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useRunSplice());
    const { result: dependency1 } = renderHook(() => useRunSplice());
    const { result: dependency2 } = renderHook(() => useGroupStrip());
    const { result: dependency3 } = renderHook(() => useStripItems());
    const { result: dependency4 } = renderHook(() => useGroupFields());
    const { result: dependency5 } = renderHook(() => useGroupStrip());
    const { result } = renderHook(() =>
      useRunReplace({
        getRootGrouping: dependency4.current.getRootGrouping,
        levelKey: dependency5.current.levelKey,
        toTagId: dependency3.current.toTagId,
        wantLevels: dependency2.current.wantLevels,
        withJoined: dependency0.current.withJoined,
        withoutAllMoved: dependency1.current.withoutAllMoved,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "replaceGroupRun",
    ]);
  });
});
