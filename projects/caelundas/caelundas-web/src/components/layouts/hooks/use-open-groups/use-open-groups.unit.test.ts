import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useOpenGroups } from "./use-open-groups";

describe(useOpenGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroups());

    expect(result.current).toStrictEqual({
      getCardClassName: expect.anything(),
      getCardStyle: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    expect(readChangedMembers(() => useOpenGroups())).toStrictEqual([]);
  });
});
