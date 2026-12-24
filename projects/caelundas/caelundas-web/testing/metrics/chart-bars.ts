import type { ChartBar } from "../../src/components/layouts/components/layout-database-metrics/components/layout-database-charts/layout-database-charts.types";

// A bar of 6 events, for the charts' tests to draw, change and compare.

/**
 * A bar of 6 events, which a test may change.
 */
export function createChartBar(overrides: Partial<ChartBar> = {}): ChartBar {
  return {
    ariaLabel: "Alpha: 6",
    change: undefined,
    color: "red",
    id: "/0:alpha",
    isExpandable: true,
    label: "Alpha",
    pending: false,
    previous: null,
    previousText: "",
    share: "75%",
    target: "/0:alpha",
    text: "6",
    value: 6,
    ...overrides,
  };
}
