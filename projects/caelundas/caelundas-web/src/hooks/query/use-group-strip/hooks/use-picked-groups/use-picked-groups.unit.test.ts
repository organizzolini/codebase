import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedGroups } from "./use-picked-groups";

describe(usePickedGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickedGroups());

    expect(result.current).toStrictEqual({
      listPickedGroups: expect.any(Function) as unknown,
    });
  });
});
