import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventsApi } from "./use-events-api";

describe(useEventsApi, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventsApi());

    expect(result.current).toStrictEqual({
      findMetricCatalog: expect.anything(),
      findMetrics: expect.anything(),
    });
  });
});
