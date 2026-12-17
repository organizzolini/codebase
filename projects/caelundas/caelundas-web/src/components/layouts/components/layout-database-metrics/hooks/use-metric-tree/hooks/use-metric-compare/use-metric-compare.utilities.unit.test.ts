import { describe, expect, it } from "vitest";

import { getSortMetric } from "./use-metric-compare.utilities";

describe(getSortMetric, () => {
  it("names the metric of a sort by count, first start or duration", () => {
    expect(getSortMetric({ sortKey: "COUNT" })).toBe("events");
    expect(getSortMetric({ sortKey: "START" })).toBe("first-start");
    expect(getSortMetric({ sortKey: "DURATION" })).toBe("duration");
  });

  it("names the metric a metric sort carries, when it is a slug", () => {
    expect(getSortMetric({ metric: "unique-names", sortKey: "METRIC" })).toBe(
      "unique-names",
    );
    expect(
      getSortMetric({ metric: "Not a slug!", sortKey: "METRIC" }),
    ).toBeUndefined();
    expect(getSortMetric({ metric: null, sortKey: "METRIC" })).toBeUndefined();
    expect(getSortMetric({ sortKey: "METRIC" })).toBeUndefined();
  });

  it("names none for a sort by name or order", () => {
    expect(getSortMetric({ sortKey: "NAME" })).toBeUndefined();
    expect(getSortMetric({ sortKey: "ORDER" })).toBeUndefined();
  });
});
