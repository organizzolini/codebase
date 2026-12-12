import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useClusterParts } from "./use-cluster-parts";

describe(useClusterParts, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useClusterParts());

    expect(result.current).toStrictEqual({
      addEdgeBlocks: expect.anything(),
      clusterEvents: expect.anything(),
      createGroupOf: expect.anything(),
      getOpenBlockMinutes: expect.anything(),
      isDefaultGrouping: expect.anything(),
      toCalendarEvents: expect.anything(),
    });
  });
});
