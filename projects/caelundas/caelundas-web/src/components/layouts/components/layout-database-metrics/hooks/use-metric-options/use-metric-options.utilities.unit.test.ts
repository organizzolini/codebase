import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_CATALOG } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/components/metric-catalog-provider/metric-catalog-provider.constants";

import {
  listChartMetrics,
  resolveMetrics,
} from "./use-metric-options.utilities";

describe("use-metric-options utilities", () => {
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
