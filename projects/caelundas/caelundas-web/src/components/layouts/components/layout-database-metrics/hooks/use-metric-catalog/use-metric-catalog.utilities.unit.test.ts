import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";
import { METRIC_CATALOG_FIXTURE } from "../../../../../../../testing/metrics/metric-catalog-fixture";
import { DEFAULT_METRICS } from "../../layout-database-metrics.constants";

import { UNREAD_CATALOG } from "./use-metric-catalog.constants";
import {
  buildMetricCatalog,
  dropMetricSorts,
  isMetricName,
  listChartMetrics,
  resolveMetrics,
} from "./use-metric-catalog.utilities";

describe("use-metric-catalog utilities", () => {
  describe(isMetricName, () => {
    it("takes every metric of the catalog, the duration one by its full name", () => {
      const refused = CATALOG.metrics.filter(
        ({ slug }) => !isMetricName(CATALOG, slug),
      );

      expect(refused.map(({ slug }) => slug)).toStrictEqual(["duration"]);
      expect(isMetricName(CATALOG, "total-duration")).toBe(true);
    });

    it("takes no attribute for a metric, whatever its name looks like", () => {
      for (const name of [
        "event-type",
        "year-division",
        "sign-aries",
        "body",
      ]) {
        expect(isMetricName(CATALOG, name)).toBe(false);
      }
    });
  });

  describe(dropMetricSorts, () => {
    it("keeps the attribute sorts and the column ones, in order", () => {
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

    it("resolves to the link's, else the layout's own, while the catalog is unread", () => {
      expect(
        resolveMetrics(UNREAD_CATALOG, "totals", ["progressive-events"]),
      ).toStrictEqual(["progressive-events"]);
      expect(resolveMetrics(UNREAD_CATALOG, "charts")).toStrictEqual(
        DEFAULT_METRICS.charts,
      );
    });
  });

  describe(buildMetricCatalog, () => {
    it("keeps the metrics in the order the API gave them", () => {
      const reversed = METRIC_CATALOG_FIXTURE.metrics.toReversed();
      const catalog = buildMetricCatalog({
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
        "unique-attributes",
        "days-with-events",
        "duration",
        "average-duration",
        "longest-duration",
      ]);
    });

    it("leaves out a default metric the catalog lacks", () => {
      const catalog = buildMetricCatalog({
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
