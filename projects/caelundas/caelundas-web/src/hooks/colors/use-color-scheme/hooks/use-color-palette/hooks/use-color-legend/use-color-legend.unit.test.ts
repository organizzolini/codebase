import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupNames } from "../../../../../../query/use-event-groups/hooks/use-group-names/use-group-names";
import { useColorPick } from "../../../use-color-pick/use-color-pick";

import { useColorLegend } from "./use-color-legend";

describe(useColorLegend, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useGroupNames());
    const { result: pick } = renderHook(() => useColorPick());
    const { result } = renderHook(() =>
      useColorLegend({
        formatDerivedKey: dependency0.current.formatDerivedKey,
        pickColor: pick.current.pickColor,
      }),
    );

    expect(Object.keys(result.current).toSorted()).toStrictEqual([
      "listValues",
      "pickColor",
    ]);
  });
});
