import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../testing/metrics/metric-catalog";
import { useMetricList } from "../../../hooks/metrics/use-metric-list/use-metric-list";

import { OLD_METRIC_ALIASES } from "./calendar-metrics.constants";
import { parseMetrics, toMetricSlug } from "./calendar-metrics.utilities";
import { EMPTY_CATALOG } from "./components/metric-catalog-provider/metric-catalog-provider.constants";
const { listChartMetrics, resolveMetrics } = renderHook(() => useMetricList())
  .result.current;

describe("calendar-metrics utilities", () => {
  describe(parseMetrics, () => {
    it("reads a list and a lone slug", () => {
      expect(parseMetrics(["progressive-events", "events"])).toStrictEqual([
        "progressive-events",
        "events",
      ]);
      expect(parseMetrics("events")).toStrictEqual(["events"]);
    });

    it("reads an old name as its slug", () => {
      expect(parseMetrics("TOTAL_DURATION_MINUTES")).toStrictEqual([
        "duration",
      ]);
      expect(parseMetrics(["PROGRESSIVE_HOURS", "events"])).toStrictEqual([
        "duration",
        "events",
      ]);
      expect(parseMetrics(["total-duration", "spans"])).toStrictEqual([
        "duration",
        "progressive-events",
      ]);
    });

    it("maps every old name to a slug of the catalog", () => {
      expect(Object.keys(OLD_METRIC_ALIASES)).toHaveLength(23);

      for (const slug of Object.values(OLD_METRIC_ALIASES)) {
        expect(CATALOG.bySlug.has(slug)).toBe(true);
      }
    });

    it("drops what is no slug, and repeats, even under another name", () => {
      expect(
        parseMetrics(["events", "STALE", 3, "EVENTS", "events"]),
      ).toStrictEqual(["events"]);
    });

    it("reads nothing as nothing", () => {
      expect(parseMetrics(["STALE"])).toBeUndefined();
      expect(parseMetrics(undefined)).toBeUndefined();
      expect(parseMetrics([])).toBeUndefined();
    });
  });

  describe(toMetricSlug, () => {
    it("keeps a slug, maps an old name, and forgets anything else", () => {
      expect(toMetricSlug("unique-names")).toBe("unique-names");
      expect(toMetricSlug("UNIQUE_NAMES")).toBe("unique-names");
      expect(toMetricSlug("Not A Slug")).toBeUndefined();
      expect(toMetricSlug("constructor")).toBe("constructor");
      expect(toMetricSlug("toString")).toBeUndefined();
      expect(toMetricSlug(7)).toBeUndefined();
      expect(toMetricSlug("")).toBeUndefined();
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
});
