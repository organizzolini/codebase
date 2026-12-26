import { describe, expect, it } from "vitest";

import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import { toMonthSpans } from "./calendar-month-grid.utilities";

describe("calendar month grid utilities", () => {
  describe(toMonthSpans, () => {
    it("asks for the whole grid, then each of its weeks", () => {
      // March 2026 starts on a Sunday, and its grid runs on to April 4th.
      expect(
        toMonthSpans(getMonthGrid(new Date("2026-03-10T12:00:00Z"))),
      ).toStrictEqual([
        { first: "2026-03-01", last: "2026-04-04" },
        { first: "2026-03-01", last: "2026-03-07" },
        { first: "2026-03-08", last: "2026-03-14" },
        { first: "2026-03-15", last: "2026-03-21" },
        { first: "2026-03-22", last: "2026-03-28" },
        { first: "2026-03-29", last: "2026-04-04" },
      ]);
    });
  });
});
