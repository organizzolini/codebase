import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CATALOG,
  MetricCatalogFixture,
} from "../../../../../../../testing/metrics/metric-catalog";

import { useMetricCatalog } from "./use-metric-catalog";
import { EMPTY_CATALOG } from "./use-metric-catalog.constants";

describe(useMetricCatalog, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMetricCatalog());

    expect(result.current).toStrictEqual({ catalog: EMPTY_CATALOG });
  });

  it("hands over the catalog the page above it loaded", () => {
    const { result } = renderHook(() => useMetricCatalog(), {
      wrapper: MetricCatalogFixture,
    });

    expect(result.current.catalog).toBe(CATALOG);
    expect(result.current.catalog.bySlug.get("events")?.name).toBe("Events");
  });
});
