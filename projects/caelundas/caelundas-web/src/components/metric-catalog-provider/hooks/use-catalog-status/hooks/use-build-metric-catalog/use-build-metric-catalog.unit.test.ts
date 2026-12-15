import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";
import { METRIC_CATALOG_FIXTURE } from "../../../../../../../testing/metrics/metric-catalog-fixture";

import { useBuildMetricCatalog } from "./use-build-metric-catalog";

describe(useBuildMetricCatalog, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBuildMetricCatalog());

    expect(result.current).toStrictEqual({
      buildMetricCatalog: expect.any(Function),
    });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => useBuildMetricCatalog());
    const first = result.current;

    rerender();

    expect(result.current.buildMetricCatalog).toBe(first.buildMetricCatalog);
  });

  describe("buildMetricCatalog", () => {
    it("keeps the metrics in the order the API gave them", () => {
      const { result } = renderHook(() => useBuildMetricCatalog());
      const reversed = METRIC_CATALOG_FIXTURE.metrics.toReversed();
      const catalog = result.current.buildMetricCatalog({
        ...METRIC_CATALOG_FIXTURE,
        metrics: reversed,
      });

      expect(catalog.metrics).toStrictEqual(reversed);
      expect(catalog.metrics[0]?.slug).toBe("last-start");
      expect(catalog.measures).toBe(METRIC_CATALOG_FIXTURE.measures);
    });

    it("finds each metric by its slug", () => {
      expect(CATALOG.bySlug.size).toBe(18);
      expect(CATALOG.bySlug.get("duration")?.unit).toBe("DURATION");
      expect(CATALOG.bySlug.get("covered-percent")?.unit).toBe("NONE");
      expect(CATALOG.bySlug.get("first-start")?.unit).toBe("INSTANT");
      expect(CATALOG.bySlug.get("nope")).toBeUndefined();
    });

    it("takes each layout's defaults from the web's lists, in their order", () => {
      expect(CATALOG.defaults.charts).toStrictEqual([
        "events",
        "unique-names",
        "duration",
      ]);
      expect(CATALOG.defaults.totals).toStrictEqual([
        "events",
        "unique-names",
        "unique-tags",
        "days-with-events",
        "duration",
        "average-duration",
        "longest-duration",
      ]);
    });

    it("leaves out a default metric the catalog lacks", () => {
      const { result } = renderHook(() => useBuildMetricCatalog());
      const catalog = result.current.buildMetricCatalog({
        ...METRIC_CATALOG_FIXTURE,
        metrics: METRIC_CATALOG_FIXTURE.metrics.filter(
          (metric) => metric.slug !== "unique-names",
        ),
      });

      expect(catalog.defaults.charts).toStrictEqual(["events", "duration"]);
      expect(catalog.defaults.totals).not.toContain("unique-names");
    });
  });
});
