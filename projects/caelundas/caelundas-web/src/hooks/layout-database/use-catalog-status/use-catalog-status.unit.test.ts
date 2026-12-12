import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCatalogStatus } from "./use-catalog-status";

describe(useCatalogStatus, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCatalogStatus());

    expect(result.current).toStrictEqual({
      askMetricCatalog: expect.anything(),
      forgetMetricCatalog: expect.anything(),
      readMetricCatalog: expect.anything(),
      toCatalogStatus: expect.anything(),
    });
  });
});
