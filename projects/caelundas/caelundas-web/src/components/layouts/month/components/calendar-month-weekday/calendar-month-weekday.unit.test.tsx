import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarMonthWeekday } from "./calendar-month-weekday";

import type { DayOpener } from "../../month.types";

describe(CalendarMonthWeekday, () => {
  it("is plain text without a day opener", () => {
    render(
      <CalendarMonthWeekday
        firstDay="2026-10-01"
        name="Tue"
        weekday={2}
      />,
    );

    expect(screen.getByRole("columnheader").textContent).toBe("Tue");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("marks the column of today", () => {
    render(
      <CalendarMonthWeekday
        firstDay="2026-10-01"
        name="Tue"
        weekday={2}
        isToday
      />,
    );

    expect(screen.getByRole("columnheader").dataset["today"]).toBe("true");
  });

  it("opens the week of the month's first day on a click", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <CalendarMonthWeekday
        firstDay="2026-10-01"
        name="Tue"
        onOpenDay={onOpenDay}
        weekday={2}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "Open the first week of October, Tuesday",
      }),
    );

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("week", "2026-10-01");
  });

  it("offers the day of the weekday's first date on a right click", async () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <CalendarMonthWeekday
        firstDay="2026-10-01"
        name="Tue"
        onOpenDay={onOpenDay}
        weekday={2}
      />,
    );
    fireEvent.contextMenu(screen.getByTestId("calendar-day-link"));
    fireEvent.click(
      await screen.findByRole("menuitem", { name: "Open day, Tuesday" }),
    );

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("day", "2026-10-06");
  });
});
