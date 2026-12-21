import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarToolbar } from "./calendar-toolbar";

describe(CalendarToolbar, () => {
  it("applies its class name", () => {
    render(<CalendarToolbar className="calendar-toolbar" />);

    expect(screen.getByTestId("calendar-toolbar").className).toBe(
      "calendar-toolbar",
    );
  });

  it("draws the filters on one line", () => {
    render(<CalendarToolbar filters={<button type="button">Filter</button>} />);

    expect(
      screen
        .getByTestId("calendar-toolbar-row")
        .contains(screen.getByRole("button", { name: "Filter" })),
    ).toBe(true);
  });

  it("draws an empty row when it has no filters", () => {
    render(<CalendarToolbar compact />);

    expect(screen.getByTestId("calendar-toolbar-row").children).toHaveLength(0);
  });
});
