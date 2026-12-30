import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarDayName } from "./calendar-day-name";

describe(CalendarDayName, () => {
  it("applies its class name", () => {
    render(
      <CalendarDayName
        className="calendar-day-name"
        day="2026-12-30"
      />,
    );

    expect(screen.getByTestId("calendar-day-name").className).toBe(
      "calendar-day-name",
    );
  });

  it("names the weekday in three letters, the last left out on a phone", () => {
    render(<CalendarDayName day="2026-12-30" />);

    expect(screen.getByTestId("calendar-day-name").textContent).toBe("Wed 30");
    expect(screen.getByText("d").className).toContain("max-md:hidden");
  });
});
