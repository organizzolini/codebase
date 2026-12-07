import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOpenGroups } from "./use-open-groups";

describe(useOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroups());

    expect(result.current).toStrictEqual({
      getCardClassName: expect.anything(),
      getCardStyle: expect.anything(),
      getInitialOpen: expect.anything(),
      getSubGroups: expect.anything(),
      toggleOpen: expect.anything(),
    });
  });
});
