import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupNames } from "../../../../query/use-event-groups/hooks/use-group-names/use-group-names";

import { useGroupMeasure } from "./use-group-measure";

describe(useGroupMeasure, () => {
  it("returns its result", () => {
    const { result: dependency0 } = renderHook(() => useGroupNames());
    const { result } = renderHook(() =>
      useGroupMeasure({ compareNatural: dependency0.current.compareNatural }),
    );

    expect(result.current).toStrictEqual({
      listApplicableSorts: expect.any(Function) as unknown,
      measureGroup: expect.any(Function) as unknown,
      numberTexts: expect.any(Function) as unknown,
    });
  });
});
