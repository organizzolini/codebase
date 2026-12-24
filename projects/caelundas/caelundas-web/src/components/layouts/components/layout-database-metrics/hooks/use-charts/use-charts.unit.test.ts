import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createChartBar } from "../../../../../../../testing/metrics/chart-bars";
import { getMetric } from "../../../../../../../testing/metrics/metric-catalog";
import { EMPTY_VALUE } from "../../layout-database-metrics.constants";
import { useMetricCompact } from "../use-metric-compact/use-metric-compact";

import { useCharts } from "./use-charts";

import type { MetricFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  MetricGroup,
  MetricNode,
} from "../../../../../calendar-frame/events-api.types";
import type { QuerySortLevel } from "../../../../../query-bar/components/sort-strip/sort-strip.types";

const {
  buildChartBars,
  colorMetricGroups,
  cycleMetricSort,
  findMetricSortDirection,
  findPreviousPaint,
  findSeriesPaint,
  isMonochrome,
  truncateChartLabel,
} = renderHook(() => useCharts()).result.current;
const { formatMetricValueCompact } = renderHook(() => useMetricCompact()).result
  .current;

const EVENTS = getMetric("events");
const TOTAL_DURATION = getMetric("duration");
const UNIQUE_NAMES = getMetric("unique-names");

const OPTIONS = {
  colors: undefined,
  compare: false,
  format: (metric: MetricFieldsFragment, value: null | number) =>
    formatMetricValueCompact(metric, value, "UTC"),
};

function createGroup(
  id: string,
  values: Record<string, [null | number, null | number]>,
  children?: readonly MetricGroup[],
): MetricGroup {
  return {
    ...(children === undefined ? {} : { children }),
    id,
    key: id.split(":").at(-1) ?? null,
    label: id,
    level: 0,
    path: null,
    rank: null,
    values: Object.entries(values).map(([metric, [value, previous]]) => ({
      metric,
      previous,
      value,
    })),
  };
}

const CHILD_ONE = createGroup("/0:a/1:one", { events: [4, 2], spans: [3, 3] });
const CHILD_TWO = createGroup("/0:a/1:two", { events: [2, 2], spans: [1, 1] });
const PARENT = createGroup(
  "/0:a",
  {
    "covered-percent": [50, 25],
    events: [6, 4],
    "unique-names": [5, null],
  },
  [CHILD_ONE, CHILD_TWO],
);
const OTHER = createGroup("/0:b", {
  events: [null, null],
  "unique-names": [8, 8],
});

function toNode(
  group: MetricGroup,
  ancestors: readonly MetricGroup[] = [],
): MetricNode {
  return {
    ancestors,
    group,
    isExpandable: group.hasChildren ?? (group.children?.length ?? 0) > 0,
  };
}

describe(useCharts, () => {
  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useCharts());
    const first = result.current;

    rerender();

    expect(result.current.buildChartBars).toBe(first.buildChartBars);
    expect(result.current.colorMetricGroups).toBe(first.colorMetricGroups);
    expect(result.current.cycleMetricSort).toBe(first.cycleMetricSort);
    expect(result.current.findMetricSortDirection).toBe(
      first.findMetricSortDirection,
    );
  });

  describe(cycleMetricSort, () => {
    const ascending: QuerySortLevel = {
      metric: "events",
      sortDirection: "ASC",
      sortKey: "METRIC",
    };

    it("appends an ascending sort by the metric", () => {
      expect(cycleMetricSort(undefined, "events")).toStrictEqual([ascending]);
      expect(
        cycleMetricSort([{ sortDirection: "ASC", sortKey: "NAME" }], "events"),
      ).toStrictEqual([{ sortDirection: "ASC", sortKey: "NAME" }, ascending]);
    });

    it("turns an ascending sort descending, and keeps the others", () => {
      const other: QuerySortLevel = {
        metric: "progressive-events",
        sortDirection: "ASC",
        sortKey: "METRIC",
      };

      expect(cycleMetricSort([other, ascending], "events")).toStrictEqual([
        other,
        { ...ascending, sortDirection: "DESC" },
      ]);
    });

    it("removes a descending sort, and is nothing when none is left", () => {
      const descending: QuerySortLevel = {
        ...ascending,
        sortDirection: "DESC",
      };

      expect(
        cycleMetricSort(
          [{ sortDirection: "ASC", sortKey: "NAME" }, descending],
          "events",
        ),
      ).toStrictEqual([{ sortDirection: "ASC", sortKey: "NAME" }]);
      expect(cycleMetricSort([descending], "events")).toBeUndefined();
    });
  });

  describe(findMetricSortDirection, () => {
    it("is the way the metric's sort goes, or nothing without one", () => {
      const sorts: QuerySortLevel[] = [
        { sortDirection: "ASC", sortKey: "NAME" },
        { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
      ];

      expect(findMetricSortDirection(sorts, "events")).toBe("DESC");
      expect(
        findMetricSortDirection(sorts, "progressive-events"),
      ).toBeUndefined();
      expect(findMetricSortDirection(undefined, "events")).toBeUndefined();
    });
  });

  describe(findSeriesPaint, () => {
    it("paints a bar in its color with no border, or the default fill", () => {
      expect(findSeriesPaint("red", false)).toStrictEqual({ fill: "red" });
      expect(findSeriesPaint(undefined, false).fill).toBe("var(--primary)");
    });

    it("paints a piece black with a white border when colors are off", () => {
      expect(findSeriesPaint("red", true)).toStrictEqual({
        fill: "#000000",
        stroke: "#ffffff",
      });
    });
  });

  describe(findPreviousPaint, () => {
    it("paints the previous period muted, or black with a white border when colors are off", () => {
      expect(findPreviousPaint(false).fill).toBe("var(--muted-foreground)");
      expect(findPreviousPaint(true)).toStrictEqual({
        fill: "#000000",
        fillOpacity: 0.4,
        stroke: "#ffffff",
      });
    });
  });

  describe(isMonochrome, () => {
    it("is true when no bar has a color", () => {
      expect(isMonochrome([createChartBar({ color: undefined })])).toBe(true);
    });

    it("is false when a bar has one", () => {
      expect(
        isMonochrome([createChartBar({ color: undefined }), createChartBar()]),
      ).toBe(false);
    });
  });

  describe(truncateChartLabel, () => {
    it("keeps a short label and cuts a long one with an ellipsis", () => {
      expect(truncateChartLabel("Mars")).toBe("Mars");
      expect(truncateChartLabel()).toBe("");
      expect(truncateChartLabel("A very long group label")).toBe(
        "A very long g…",
      );
    });
  });

  describe(buildChartBars, () => {
    it("draws a group's bar with its own value, its subgroups loaded or not", () => {
      const [bar] = buildChartBars([toNode(PARENT)], EVENTS, OPTIONS);

      expect(bar?.value).toBe(6);
      expect(bar?.share).toBe("100%");
      expect(bar?.ariaLabel).toBe("/0:a: 6");
      expect(bar?.target).toBe("/0:a");
      expect(bar?.change).toBeUndefined();
      expect(bar?.previous).toBeNull();
    });

    it("takes a bar's share of every bar shown", () => {
      const bars = buildChartBars(
        [toNode(CHILD_ONE, [PARENT]), toNode(CHILD_TWO, [PARENT])],
        EVENTS,
        OPTIONS,
      );

      expect(bars.map((bar) => bar.share)).toStrictEqual(["67%", "33%"]);
    });

    it("draws a bar for a metric that does not add up, with no share", () => {
      const [bar] = buildChartBars([toNode(PARENT)], UNIQUE_NAMES, OPTIONS);

      expect(bar?.id).toBe("/0:a");
      expect(bar?.value).toBe(5);
      expect(bar?.share).toBe("");
    });

    it("colors a bar by its group", () => {
      const colors = new Map([[PARENT.id, "blue"]]);

      expect(
        buildChartBars([toNode(PARENT)], EVENTS, { ...OPTIONS, colors })[0]
          ?.color,
      ).toBe("blue");
      expect(
        buildChartBars([toNode(PARENT)], EVENTS, OPTIONS)[0]?.color,
      ).toBeUndefined();
    });

    it("shows the previous period and the change when compared", () => {
      const [bar] = buildChartBars([toNode(PARENT)], EVENTS, {
        ...OPTIONS,
        compare: true,
      });

      expect(bar?.previous).toBe(4);
      expect(bar?.previousText).toBe("4");
      expect(bar?.change?.direction).toBe("up");
    });

    it("shows no change for a group with no previous value", () => {
      const [bar] = buildChartBars([toNode(PARENT)], UNIQUE_NAMES, {
        ...OPTIONS,
        compare: true,
      });

      expect(bar?.change).toBeUndefined();
      expect(bar?.previous).toBeNull();
    });

    it("writes a missing value as a dash with no height", () => {
      const [bar] = buildChartBars([toNode(OTHER)], EVENTS, OPTIONS);

      expect(bar?.text).toBe(EMPTY_VALUE);
      expect(bar?.value).toBe(0);
      expect(bar?.share).toBe("");
      expect(bar?.target).toBeUndefined();
    });

    it("closes the open group above a subgroup", () => {
      const [bar] = buildChartBars(
        [toNode(CHILD_ONE, [PARENT])],
        EVENTS,
        OPTIONS,
      );

      expect(bar?.target).toBe(PARENT.id);
      expect(bar?.isExpandable).toBe(false);
    });
  });

  describe("compact durations", () => {
    it("writes a bar's duration with the compact span, the previous's too", () => {
      const group = createGroup("/0:d", {
        duration: [525_600 + 43_200 + 4320 + 720, 1440],
      });
      const [bar] = buildChartBars([toNode(group)], TOTAL_DURATION, {
        ...OPTIONS,
        compare: true,
      });

      expect(bar?.text).toBe("1 y 1 mo 3 d");
      expect(bar?.ariaLabel).toBe("/0:d: 1 y 1 mo 3 d");
      expect(bar?.previousText).toBe("1 d");
    });
  });

  describe(colorMetricGroups, () => {
    it("is nothing when colors are off", () => {
      expect(colorMetricGroups([PARENT], undefined)).toBeUndefined();
    });

    it("gives a tag its own color and a subgroup a shade near its parent's", () => {
      const colors = colorMetricGroups(
        [PARENT, OTHER],
        new Map([["a", "oklch(0.7 0.15 30)"]]),
      );

      expect(colors?.get(PARENT.id)).toBe("oklch(0.7 0.15 30)");
      expect(colors?.get(CHILD_ONE.id)).toMatch(/^oklch/);
      expect(colors?.get(CHILD_ONE.id)).not.toBe(colors?.get(CHILD_TWO.id));
      expect(colors?.has(OTHER.id)).toBe(false);
    });

    it("leaves a group with no key uncolored", () => {
      const colors = colorMetricGroups(
        [{ ...OTHER, key: null }],
        new Map([["b", "red"]]),
      );

      expect(colors?.size).toBe(0);
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useCharts());

    expect(result.current).toStrictEqual({
      buildChartBars: expect.any(Function),
      colorMetricGroups: expect.any(Function),
      cycleMetricSort: expect.any(Function),
      findBarClassName: expect.any(Function),
      findMetricSortDirection: expect.any(Function),
      findPreviousPaint: expect.any(Function),
      findSeriesPaint: expect.any(Function),
      isMonochrome: expect.any(Function),
      truncateChartLabel: expect.any(Function),
    });
  });
});
