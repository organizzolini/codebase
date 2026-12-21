import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../../../../../testing/metrics/metric-catalog";

import { useCatalogStatus } from "./use-catalog-status";
import {
  askMetricCatalog,
  forgetMetricCatalog,
  readMetricCatalog,
} from "./use-catalog-status.utilities";

const { toCatalogStatus } = renderHook(() => useCatalogStatus()).result.current;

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

  it("hands out the pure functions that read and forget the catalog", () => {
    const { result } = renderHook(() => useCatalogStatus());

    expect(result.current.askMetricCatalog).toBe(askMetricCatalog);
    expect(result.current.forgetMetricCatalog).toBe(forgetMetricCatalog);
    expect(result.current.readMetricCatalog).toBe(readMetricCatalog);
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCatalogStatus());
    const first = result.current;

    rerender();

    expect(result.current.askMetricCatalog).toBe(first.askMetricCatalog);
    expect(result.current.forgetMetricCatalog).toBe(first.forgetMetricCatalog);
    expect(result.current.readMetricCatalog).toBe(first.readMetricCatalog);
    expect(result.current.toCatalogStatus).toBe(first.toCatalogStatus);
  });

  describe(toCatalogStatus, () => {
    it("is ready with the catalog, an error with only a cause, else loading", () => {
      expect(toCatalogStatus({ catalog: CATALOG, error: undefined })).toBe(
        "ready",
      );
      expect(
        toCatalogStatus({ catalog: undefined, error: new Error("down") }),
      ).toBe("error");
      expect(toCatalogStatus({ catalog: undefined, error: undefined })).toBe(
        "loading",
      );
    });
  });
});
