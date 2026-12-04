import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenGroups } from "./use-open-groups";

describe(useOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroups());

    expect(result.current).toStrictEqual({
      getCardClassName: expect.any(Function) as unknown,
      getCardStyle: expect.any(Function) as unknown,
      getInitialOpen: expect.any(Function) as unknown,
      getSubGroups: expect.any(Function) as unknown,
      toggleOpen: expect.any(Function) as unknown,
    });
  });
});
