import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { getMetric } from "../../../../../../testing/metrics/metric-catalog";
import { useMetricValues } from "../../../use-metric-values/use-metric-values";

import { useChartSegments } from "./use-chart-segments";

import type { MetricNode } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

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

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() =>
      useChartSegments({ findMetricValue }),
    );
    const first = result.current;

    rerender();

    expect(result.current.formatShare).toBe(first.formatShare);
    expect(result.current.listParts).toBe(first.listParts);
    expect(result.current.toSegments).toBe(first.toSegments);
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
