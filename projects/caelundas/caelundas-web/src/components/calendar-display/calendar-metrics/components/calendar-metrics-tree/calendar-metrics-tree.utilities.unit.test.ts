import { describe, expect, it } from "vitest";

import { getSortMetric } from "./calendar-metrics-tree.utilities";

describe("calendar-metrics tree utilities", () => {
  describe(getSortMetric, () => {
    it("names the metric a sort measures", () => {
      expect(getSortMetric({ direction: "asc", key: "count" })).toBe("events");
      expect(getSortMetric({ direction: "asc", key: "first" })).toBe(
        "first-start",
      );
      expect(getSortMetric({ direction: "asc", key: "duration" })).toBe(
        "duration",
      );
    });

    it("names none for a name or an order", () => {
      expect(getSortMetric({ direction: "asc", key: "name" })).toBeUndefined();
    });

    it("takes a metric sort's slug when it is one", () => {
      expect(
        getSortMetric({ direction: "desc", key: "metric", metric: "events" }),
      ).toBe("events");
      expect(
        getSortMetric({ direction: "desc", key: "metric", metric: "no way" }),
      ).toBeUndefined();
    });
  });
});
