import { describe, expect, it } from "vitest";

import { getSortMetric } from "./use-metric-compare.utilities";

describe(getSortMetric, () => {
  it("names the metric of a sort by count, first start or duration", () => {
    expect(getSortMetric({ field: "count", order: "ASCENDING" })).toBe(
      "events",
    );
    expect(getSortMetric({ field: "start", order: "ASCENDING" })).toBe(
      "first-start",
    );
    expect(getSortMetric({ field: "duration", order: "ASCENDING" })).toBe(
      "duration",
    );
  });

  it("names the metric a metric sort carries", () => {
    expect(getSortMetric({ field: "unique-names", order: "ASCENDING" })).toBe(
      "unique-names",
    );
  });

  it("names none for a sort by name, tag order or a tag", () => {
    for (const field of ["name", "group", "sign-portion_whole"]) {
      expect(getSortMetric({ field, order: "ASCENDING" })).toBeUndefined();
    }
  });
});
