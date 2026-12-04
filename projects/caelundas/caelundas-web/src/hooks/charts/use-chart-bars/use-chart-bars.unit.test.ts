import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getMetric } from "../../../../testing/metrics/metric-catalog";
import { EMPTY_VALUE } from "../../../components/calendar-display/calendar-metrics/calendar-metrics.constants";
import { useCompactMetricFormat } from "../../calendar/use-calendar-display/use-compact-metric-format";

import { useChartBars } from "./use-chart-bars";

import type {
  MetricDescriptor,
  MetricGroup,
  MetricNode,
} from "../../../components/calendar-display/calendar-metrics/calendar-metrics.types";

const { buildChartBars } = renderHook(() => useChartBars()).result.current;

const { formatMetricValueCompact } = renderHook(() => useCompactMetricFormat())
  .result.current;

const EVENTS = getMetric("events");

const UNIQUE_NAMES = getMetric("unique-names");

const OPTIONS = {
  colors: undefined,
  compare: false,
  format: (metric: MetricDescriptor, value: null | number) =>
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
    isExpandable: (group.children?.length ?? 0) > 0,
  };
}

describe(useChartBars, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartBars());

    expect(result.current).toStrictEqual({
      buildChartBars: expect.any(Function) as unknown,
    });
  });

  describe(buildChartBars, () => {
    it("stacks a group's bar by its subgroups for an additive metric", () => {
      const [bar] = buildChartBars([toNode(PARENT)], EVENTS, OPTIONS);

      expect(bar?.segments.map((segment) => segment.id)).toStrictEqual([
        CHILD_ONE.id,
        CHILD_TWO.id,
      ]);
      expect(bar?.segments.map((segment) => segment.value)).toStrictEqual([
        4, 2,
      ]);
      expect(bar?.segments.map((segment) => segment.share)).toStrictEqual([
        "67%",
        "33%",
      ]);
      expect(bar?.ariaLabel).toBe("/0:a: 6");
      expect(bar?.target).toBe("/0:a");
      expect(bar?.change).toBeUndefined();
      expect(bar?.previous).toBeNull();
    });

    it("stacks a bar the grouping does not split by its preview children, the group's own value kept", () => {
      const preview = (id: string, events: number): MetricGroup => ({
        ...createGroup(id, { events: [events, null] }),
        isPreview: true,
      });
      const host = createGroup("/0:c", { events: [10, null] }, [
        preview("/0:c/1:p", 6),
        preview("/0:c/1:q", 3),
      ]);
      const [bar] = buildChartBars([toNode(host)], EVENTS, OPTIONS);

      expect(bar?.segments.map((segment) => segment.id)).toStrictEqual([
        "/0:c/1:p",
        "/0:c/1:q",
      ]);
      expect(bar?.segments.map((segment) => segment.value)).toStrictEqual([
        6, 3,
      ]);
      expect(bar?.ariaLabel).toBe("/0:c: 10");
      expect(bar?.isExpandable).toBe(true);
    });

    it("takes a segment's share of every bar shown", () => {
      const bars = buildChartBars(
        [toNode(CHILD_ONE, [PARENT]), toNode(CHILD_TWO, [PARENT])],
        EVENTS,
        OPTIONS,
      );

      expect(bars.map((bar) => bar.segments[0]?.share)).toStrictEqual([
        "67%",
        "33%",
      ]);
    });

    it("draws one bar for a metric that does not add up, with no share", () => {
      const [bar] = buildChartBars([toNode(PARENT)], UNIQUE_NAMES, OPTIONS);

      expect(bar?.segments).toHaveLength(1);
      expect(bar?.segments[0]?.id).toBe("/0:a");
      expect(bar?.segments[0]?.value).toBe(5);
      expect(bar?.segments[0]?.share).toBe("");
    });

    it("colors each segment by its group", () => {
      const colors = new Map([[CHILD_ONE.id, "red"]]);
      const [bar] = buildChartBars([toNode(PARENT)], EVENTS, {
        ...OPTIONS,
        colors,
      });

      expect(bar?.segments.map((segment) => segment.color)).toStrictEqual([
        "red",
        undefined,
      ]);
    });

    it("colors a bar by its group and marks the pieces that have subgroups", () => {
      const colors = new Map([[PARENT.id, "blue"]]);
      const [bar] = buildChartBars([toNode(PARENT)], EVENTS, {
        ...OPTIONS,
        colors,
      });

      expect(bar?.color).toBe("blue");
      expect(
        bar?.segments.map((segment) => segment.isExpandable),
      ).toStrictEqual([false, false]);

      const [stacked] = buildChartBars(
        [
          toNode({
            ...PARENT,
            children: [{ ...CHILD_ONE, children: [OTHER] }],
          }),
        ],
        EVENTS,
        OPTIONS,
      );

      expect(
        stacked?.segments.map((segment) => segment.isExpandable),
      ).toStrictEqual([true]);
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
      expect(bar?.segments[0]?.value).toBe(0);
      expect(bar?.segments[0]?.share).toBe("");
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
});
