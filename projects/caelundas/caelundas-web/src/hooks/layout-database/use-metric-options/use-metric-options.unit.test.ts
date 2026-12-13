import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG, getMetric } from "../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../components/layouts/layout-database-metrics/components/metric-catalog-provider/metric-catalog-provider.constants";
import { METRIC_BRANCHES } from "../../../components/layouts/layout-database-metrics/layout-database-metrics.constants";

import { useMetricOptions } from "./use-metric-options";

const { getMetricOptions, isInstantMetric, listChartMetrics, resolveMetrics } =
  renderHook(() => useMetricOptions()).result.current;

describe(useMetricOptions, () => {
  describe(getMetricOptions, () => {
    it("nests every metric once under the branch of its unit, by position", () => {
      const options = getMetricOptions(CATALOG);

      expect(options.map((option) => option.value)).toStrictEqual(
        METRIC_BRANCHES.map((branch) => branch.value),
      );
      expect(
        options.flatMap((option) =>
          (option.children ?? []).map((child) => child.value),
        ),
      ).toStrictEqual(
        METRIC_BRANCHES.flatMap((branch) =>
          CATALOG.metrics
            .filter((metric) => metric.unit === branch.unit)
            .map((metric) => metric.slug),
        ),
      );
    });

    it("leaves the dates out of the Charts' options, and their branch", () => {
      const options = getMetricOptions(CATALOG, "charts");
      const values = options.flatMap((option) =>
        (option.children ?? []).map((child) => child.value),
      );

      expect(values).not.toContain("first-start");
      expect(values).not.toContain("last-start");
      expect(options.map((option) => option.value)).not.toContain(
        "branch:times",
      );
      expect(getMetricOptions(CATALOG, "totals")).toHaveLength(
        METRIC_BRANCHES.length,
      );
    });

    it("gives each metric its name and note from the catalog", () => {
      const [counts] = getMetricOptions(CATALOG);
      const [events] = counts?.children ?? [];

      expect(events?.label).toBe("Events");
      expect(events?.description).toBe(getMetric("events").note);
    });

    it("offers nothing until the catalog is read", () => {
      expect(getMetricOptions(EMPTY_CATALOG)).toStrictEqual([]);
    });
  });

  describe(isInstantMetric, () => {
    it("tells a date from a duration and a count", () => {
      expect(isInstantMetric(getMetric("first-start"))).toBe(true);
      expect(isInstantMetric(getMetric("duration"))).toBe(false);
      expect(isInstantMetric(getMetric("events"))).toBe(false);
      expect(isInstantMetric(undefined)).toBe(false);
    });
  });

  describe(listChartMetrics, () => {
    it("drops the dates and keeps the rest in order", () => {
      expect(
        listChartMetrics(CATALOG, [
          "first-start",
          "progressive-events",
          "last-start",
          "events",
        ]),
      ).toStrictEqual(["progressive-events", "events"]);
    });

    it("keeps the metrics as given when there is no date among them", () => {
      const slugs = ["progressive-events", "events"];

      expect(listChartMetrics(CATALOG, slugs)).toBe(slugs);
    });

    it("falls back to the Charts' defaults when only dates are left", () => {
      expect(listChartMetrics(CATALOG, ["first-start"])).toBe(
        CATALOG.defaults.charts,
      );
    });
  });

  describe(resolveMetrics, () => {
    it("drops the dates from the Charts' metrics, not the Totals'", () => {
      expect(
        resolveMetrics(CATALOG, "charts", [
          "first-start",
          "progressive-events",
        ]),
      ).toStrictEqual(["progressive-events"]);
      expect(resolveMetrics(CATALOG, "totals", ["first-start"])).toStrictEqual([
        "first-start",
      ]);
    });

    it("keeps the link's metrics the catalog knows, and drops the rest", () => {
      expect(
        resolveMetrics(CATALOG, "totals", [
          "progressive-events",
          "unknown-slug",
        ]),
      ).toStrictEqual(["progressive-events"]);
    });

    it("falls back to the layout's defaults", () => {
      expect(resolveMetrics(CATALOG, "charts", undefined)).toBe(
        CATALOG.defaults.charts,
      );
      expect(resolveMetrics(CATALOG, "totals", [])).toBe(
        CATALOG.defaults.totals,
      );
      expect(resolveMetrics(CATALOG, "totals", ["unknown-slug"])).toBe(
        CATALOG.defaults.totals,
      );
    });

    it("falls back to the charts' defaults for any other layout", () => {
      expect(resolveMetrics(CATALOG, "table", undefined)).toBe(
        CATALOG.defaults.charts,
      );
      expect(resolveMetrics(CATALOG, undefined, undefined)).toBe(
        CATALOG.defaults.charts,
      );
    });

    it("resolves to none until the catalog is read", () => {
      expect(
        resolveMetrics(EMPTY_CATALOG, "totals", ["progressive-events"]),
      ).toStrictEqual([]);
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricOptions());
    const first = result.current;

    rerender();

    expect(result.current.getMetricOptions).toBe(first.getMetricOptions);
    expect(result.current.resolveMetrics).toBe(first.resolveMetrics);
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useMetricOptions());

    expect(result.current).toStrictEqual({
      getMetricOptions: expect.any(Function),
      isInstantMetric: expect.any(Function),
      listChartMetrics: expect.any(Function),
      resolveMetrics: expect.any(Function),
    });
  });
});
