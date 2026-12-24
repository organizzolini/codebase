import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";

import {
  dropMetricSorts,
  isMetricName,
  listChartMetrics,
  resolveMetrics,
} from "./use-metric-catalog.utilities";

describe("use-metric-catalog utilities", () => {
  describe(isMetricName, () => {
    it("takes every metric of the catalog, the duration one by its full name", () => {
      for (const { slug } of CATALOG.metrics) {
        expect(isMetricName(CATALOG, slug), slug).toBe(slug !== "duration");
      }

      expect(isMetricName(CATALOG, "total-duration")).toBe(true);
    });

    it("takes no tag for a metric, whatever its name looks like", () => {
      for (const name of [
        "event-type",
        "year-division",
        "sign_aries",
        "body",
      ]) {
        expect(isMetricName(CATALOG, name), name).toBe(false);
      }
    });
  });

  describe(dropMetricSorts, () => {
    it("keeps the tag sorts and the column ones, in order", () => {
      const sort = ["event-type", "unique-names", "duration", "events"].map(
        (field) => ({ field, order: "ASCENDING" as const }),
      );

      expect(
        dropMetricSorts(CATALOG, sort).map(({ field }) => field),
      ).toStrictEqual(["event-type", "duration"]);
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

    it("keeps every metric the link names, leaving none out", () => {
      const slugs = ["progressive-events", "first-start"];

      expect(resolveMetrics(CATALOG, "totals", slugs)).toBe(slugs);
    });

    it("falls back to the layout's defaults", () => {
      expect(resolveMetrics(CATALOG, "charts", undefined)).toBe(
        CATALOG.defaults.charts,
      );
      expect(resolveMetrics(CATALOG, "totals", [])).toBe(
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
