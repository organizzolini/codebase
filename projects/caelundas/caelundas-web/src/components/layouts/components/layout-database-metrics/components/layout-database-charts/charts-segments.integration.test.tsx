import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { readMetricTree } from "../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { stubChartSize } from "../../../../../../../testing/metrics/chart-size";
import { createLoadedMetrics } from "../../../../../../../testing/metrics/loaded-metrics";
import { renderWithSearch } from "../../../../../../../testing/render-with-search";
import { LayoutGroupsProvider } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/layout-groups-provider";
import { GroupStrip } from "../../../../../query-bar/components/group-strip/group-strip";

import { LayoutDatabaseCharts } from "./layout-database-charts";

import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";

// jsdom lays nothing out, so a chart is given a size to draw its bars at.
vi.mock("@codebase/presentation", async () => {
  const sizing =
    await import("../../../../../../../testing/metrics/chart-size");

  return sizing.mockChartTooltip();
});

// Each test renders the strip and the chart under one provider, which a loaded
// continuous integration runner needs seconds for.
vi.setConfig({ testTimeout: 30_000 });

const GROUPING: EventGroupLevelInput[] = [
  { field: "year" },
  { field: "month" },
  { field: "day" },
];

/**
 * The chart's drawn pieces, in the order of its series: each stack position across the bars, the first bar's piece then the second's.
 */
function findPieces(): Element[] {
  return [...document.querySelectorAll(".recharts-bar-rectangle")];
}

/**
 * The names of the bars the chart lists for a keyboard, such as `2026: 4`.
 */
function readBars(): string[] {
  return within(screen.getByTestId("metric-chart"))
    .getAllByTestId("chart-bar-row")
    .map((bar) => bar.textContent);
}

async function renderChartWithStrip(
  grouping: EventGroupLevelInput[] = GROUPING,
): Promise<void> {
  serveCalendarApi();

  const loadedMetrics = createLoadedMetrics();
  const tree = await readMetricTree({
    compare: false,
    grouping,
    loadedMetrics,
  });

  await renderWithSearch(
    <LayoutGroupsProvider>
      <GroupStrip
        facets={[]}
        layout="charts"
      />
      <LayoutDatabaseCharts
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        compare={false}
        grouping={grouping}
        loadedMetrics={loadedMetrics}
        onNavigationChange={vi.fn<() => void>()}
        sort={undefined}
        timeZone="America/New_York"
        tree={tree}
      />
    </LayoutGroupsProvider>,
    { group: grouping },
  );
}

describe("charts segments", () => {
  beforeEach(() => {
    stubChartSize();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("opens the bar of the piece clicked into its own bars, the groups read beneath it", async () => {
    await renderChartWithStrip();

    await waitFor(() => {
      expect(readBars()).toStrictEqual(["2026: 4"]);
    });

    // A closed group is drawn as one piece.
    await waitFor(() => {
      expect(findPieces()).toHaveLength(1);
    });

    const [piece] = findPieces();

    if (piece === undefined) {
      throw new Error("No piece drawn");
    }

    fireEvent.click(piece);

    // The year is replaced by the months read beneath it.
    await waitFor(() => {
      expect(readBars()).toContain("March 2026: 3");
    });

    expect(readBars()).not.toContain("2026: 4");
    // The Group strip draws no button for the group opened.
    expect(screen.queryByRole("button", { name: "2026 options" })).toBeNull();
  });

  it.each([
    ["body", ["Sun: 1", "Mercury: 1", "Venus: 2", "Mars: 1"]],
    ["element", ["Fire: 2", "Other: 2"]],
  ])(
    "draws a bar per value of the %s field, an event counted under each it has",
    async (field, bars) => {
      await renderChartWithStrip([{ field: `tag:${field}` }]);

      await waitFor(() => {
        expect(readBars()).toStrictEqual(bars);
      });
    },
  );
});
