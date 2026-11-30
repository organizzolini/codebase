import { describe, expect, it } from "vitest";

import { createPeriodKeysSql } from "./event-grouping.utilities";

describe("event grouping utilities", () => {
  describe(createPeriodKeysSql, () => {
    it("writes each period's key over the day and hour it is given", () => {
      expect.hasAssertions();

      const keys = createPeriodKeysSql("e.end_local_day", "e.end_hour");

      expect(keys.day).toBe("e.end_local_day");
      expect(keys.month).toBe("substr(e.end_local_day, 1, 7)");
      expect(keys.hour).toBe("right('0' || e.end_hour::text, 2)");
      expect(keys.weekday).toBe(
        "extract(dow from e.end_local_day::date)::integer::text",
      );
    });
  });
});
