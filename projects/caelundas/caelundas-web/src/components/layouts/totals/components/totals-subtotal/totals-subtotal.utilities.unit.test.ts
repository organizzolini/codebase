import { describe, expect, it } from "vitest";

import { getMetric } from "../../../../../../testing/metrics/metric-catalog";

import { readRowFigures } from "./totals-subtotal.utilities";

import type { MetricGroup } from "../../../metrics/metrics.types";

const GROUP: MetricGroup = {
  id: "/0:alpha",
  isPreview: false,
  key: "alpha",
  label: "Alpha",
  level: 0,
  path: null,
  rank: "alpha",
  values: [
    { metric: "events", previous: 4, value: 6 },
    { metric: "first-start", previous: null, value: 1000 },
  ],
};

describe(readRowFigures, () => {
  it("reads a group's value, previous and share of the whole", () => {
    expect(readRowFigures(GROUP, getMetric("events"), 12)).toStrictEqual({
      previous: 4,
      share: 50,
      value: 6,
    });
  });

  it("gives no share for a metric that does not add up", () => {
    expect(
      readRowFigures(GROUP, getMetric("first-start"), 1000).share,
    ).toBeNull();
  });

  it("reads a metric the group lacks as unknown", () => {
    expect(
      readRowFigures(GROUP, getMetric("progressive-events"), 12),
    ).toStrictEqual({
      previous: null,
      share: null,
      value: null,
    });
  });
});
