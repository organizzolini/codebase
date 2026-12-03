import { describe, expect, it } from "vitest";

import {
  getLayoutWindows,
  getZonedMidnight,
  isDayShown,
  parseCalendarDate,
} from "./calendar-window.utilities";

const THURSDAY = parseCalendarDate("2026-10-22", new Date());

describe(isDayShown, () => {
  it("shows the day a day view opens on, and no other", () => {
    expect(isDayShown("2026-10-22", { anchor: THURSDAY, layout: "day" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-21", { anchor: THURSDAY, layout: "day" })).toBe(
      false,
    );
    expect(isDayShown("2026-10-23", { anchor: THURSDAY, layout: "day" })).toBe(
      false,
    );
  });

  it("shows the whole week around the day it opens on", () => {
    expect(isDayShown("2026-10-18", { anchor: THURSDAY, layout: "week" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-24", { anchor: THURSDAY, layout: "week" })).toBe(
      true,
    );
    expect(isDayShown("2026-10-17", { anchor: THURSDAY, layout: "week" })).toBe(
      false,
    );
    expect(isDayShown("2026-10-25", { anchor: THURSDAY, layout: "week" })).toBe(
      false,
    );
  });

  it("shows the days of the month around the day it opens on", () => {
    expect(
      isDayShown("2026-10-01", { anchor: THURSDAY, layout: "month" }),
    ).toBe(true);
    expect(
      isDayShown("2026-10-31", { anchor: THURSDAY, layout: "month" }),
    ).toBe(true);
    expect(
      isDayShown("2026-12-15", { anchor: THURSDAY, layout: "month" }),
    ).toBe(false);
  });

  it("gives the Charts and Totals the table's days", () => {
    const options = { agendaDays: 14 };
    const table = getLayoutWindows("table", THURSDAY, options);

    expect(getLayoutWindows("charts", THURSDAY, options)).toStrictEqual(table);
    expect(getLayoutWindows("totals", THURSDAY, options)).toStrictEqual(table);
    expect(
      isDayShown("2026-11-10", {
        anchor: THURSDAY,
        layout: "charts",
        options: { agendaDays: 30 },
      }),
    ).toBe(true);
  });

  it("follows the table's days and the timeline's scale", () => {
    expect(
      isDayShown("2026-11-10", {
        anchor: THURSDAY,
        layout: "table",
        options: { agendaDays: 30 },
      }),
    ).toBe(true);
    expect(
      isDayShown("2026-12-30", {
        anchor: THURSDAY,
        layout: "table",
        options: { agendaDays: 30 },
      }),
    ).toBe(false);
    expect(
      isDayShown("2026-10-20", {
        anchor: THURSDAY,
        layout: "timeline",
        options: { scale: "week" },
      }),
    ).toBe(true);
    expect(
      isDayShown("2026-10-29", {
        anchor: THURSDAY,
        layout: "timeline",
        options: { scale: "week" },
      }),
    ).toBe(false);
  });

  describe(getZonedMidnight, () => {
    it("begins a day at the zone's own midnight, behind UTC, ahead of it, and in UTC", () => {
      expect(
        getZonedMidnight("2026-03-04", "America/New_York").toISOString(),
      ).toBe("2026-03-04T05:00:00.000Z");
      expect(getZonedMidnight("2026-03-04", "Asia/Tokyo").toISOString()).toBe(
        "2026-03-03T15:00:00.000Z",
      );
      expect(getZonedMidnight("2026-03-04", "UTC").toISOString()).toBe(
        "2026-03-04T00:00:00.000Z",
      );
    });

    it("follows the zone's offset across a change to summer time", () => {
      expect(
        getZonedMidnight("2026-03-08", "America/New_York").toISOString(),
      ).toBe("2026-03-08T05:00:00.000Z");
      expect(
        getZonedMidnight("2026-03-09", "America/New_York").toISOString(),
      ).toBe("2026-03-09T04:00:00.000Z");
    });
  });
});
