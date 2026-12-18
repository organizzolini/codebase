import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { getMetric } from "../../../../../../../../../testing/metrics/metric-catalog";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import { useChartSegments } from "./use-chart-segments";

import type { MetricNode } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

const { findMetricValue } = renderHook(() => useMetricValues()).result.current;
const { formatShare, listParts, toSegments } = renderHook(() =>
  useChartSegments({ findMetricValue }),
).result.current;

const EVENTS = getMetric("events");

function createNode(): MetricNode {
  const group = {
    id: "/0:a",
    isPreview: false,
    key: "a",
    label: "a",
    level: 0,
    path: null,
    rank: null,
    values: [{ metric: "events", previous: null, value: 4 }],
  };

  return { ancestors: [], group, isExpandable: false };
}

describe(useChartSegments, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChartSegments({ findMetricValue }));

    expect(result.current).toStrictEqual({
      formatShare: expect.anything(),
      listParts: expect.anything(),
      toSegments: expect.anything(),
    });
  });

  it("keeps its functions across a rerender, and builds anew for a new findMetricValue", () => {
    const replacement = vi.fn(() => ({
      metric: "events",
      previous: null,
      value: 9,
    }));
    const { rerender, result } = renderHook(
      (props) => useChartSegments(props),
      { initialProps: { findMetricValue } },
    );
    const before = result.current;

    rerender({ findMetricValue });

    expect(result.current.formatShare).toBe(before.formatShare);
    expect(result.current.listParts).toBe(before.listParts);
    expect(result.current.toSegments).toBe(before.toSegments);

    rerender({ findMetricValue: replacement });

    expect(result.current.formatShare).toBe(before.formatShare);
    expect(result.current.listParts).toBe(before.listParts);
    expect(result.current.toSegments).not.toBe(before.toSegments);

    const options = { colors: undefined, compare: false, format: () => "9" };
    const [segment] = result.current.toSegments(createNode(), EVENTS, {
      options,
      whole: 9,
    });

    expect(replacement).toHaveBeenCalledWith(expect.anything(), "events");
    expect(segment?.value).toBe(9);
  });

  describe(formatShare, () => {
    it("writes a ratio as a whole percent", () => {
      expect(formatShare(0.4)).toBe("40%");
    });
  });

  describe(listParts, () => {
    it("draws a group without subgroups whole", () => {
      const node = createNode();

      expect(listParts(node, EVENTS)).toStrictEqual([node.group]);
    });
  });

  describe(toSegments, () => {
    it("gives a group's piece its value and share of the whole", () => {
      const options = { colors: undefined, compare: false, format: () => "4" };

      expect(
        toSegments(createNode(), EVENTS, { options, whole: 8 }),
      ).toStrictEqual([
        {
          color: undefined,
          id: "/0:a",
          isExpandable: false,
          label: "a",
          share: "50%",
          text: "4",
          value: 4,
        },
      ]);
    });
  });
});
