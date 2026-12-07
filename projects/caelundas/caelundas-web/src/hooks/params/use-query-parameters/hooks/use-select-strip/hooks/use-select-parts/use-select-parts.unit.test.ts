import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSelectParts } from "./use-select-parts";

describe(useSelectParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSelectParts());

    expect(result.current).toStrictEqual({
      createGroupItems: expect.anything(),
      isOfferedRow: expect.anything(),
      moveListItem: expect.anything(),
      resolveColumns: expect.anything(),
    });
  });
});
