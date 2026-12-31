import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../../../../../testing/metrics/metric-catalog";

import { getSortMetric } from "./use-metric-compare.utilities";

describe(getSortMetric, () => {
  it("names the metric of a sort by count, first start or duration", () => {
    expect(getSortMetric(CATALOG, { field: "count", order: "ASCENDING" })).toBe(
      "events",
    );
    expect(getSortMetric(CATALOG, { field: "start", order: "ASCENDING" })).toBe(
      "first-start",
    );
    expect(
      getSortMetric(CATALOG, { field: "duration", order: "ASCENDING" }),
    ).toBe("duration");
  });

  it("names the metric a metric sort carries", () => {
    expect(
      getSortMetric(CATALOG, { field: "unique-names", order: "ASCENDING" }),
    ).toBe("unique-names");
  });

  it("names the duration metric by its slug when the link names it in full", () => {
    expect(
      getSortMetric(CATALOG, { field: "total-duration", order: "ASCENDING" }),
    ).toBe("duration");
  });

  it("names none for a sort by name, attribute order or an attribute", () => {
    for (const field of [
      "name",
      "group",
      "sign-portion-whole-sign",
      "event-type",
    ]) {
      expect(
        getSortMetric(CATALOG, { field, order: "ASCENDING" }),
      ).toBeUndefined();
    }
  });
});
