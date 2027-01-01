import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  HOURS_ATTRIBUTE,
  SIDEWAYS_ATTRIBUTE,
  UPWARD_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

import { CalendarGridRow } from "./calendar-grid-row";

import type { CalendarGridRowProperties } from "./calendar-grid-row";

const ROW: CalendarGridRowProperties = {
  children: (index) => `cell ${String(index)}`,
  label: "Days",
  spans: ["a", "b", "c", "d"].map((id, index) => ({
    id,
    start: index * 100,
    width: 100,
  })),
  width: 400,
  window: [0, 400],
};

describe(CalendarGridRow, () => {
  it("applies its class name", () => {
    render(
      <CalendarGridRow
        {...ROW}
        className="calendar-grid-row"
      />,
    );

    expect(screen.getByTestId("calendar-grid-row").className).toBe(
      "calendar-grid-row",
    );
  });

  it("draws the cells within the window alone, those before them as space", () => {
    render(
      <CalendarGridRow
        {...ROW}
        window={[150, 300]}
      />,
    );

    const first = screen.getByText("cell 1");

    expect(screen.getAllByText(/^cell/u)).toHaveLength(2);
    expect(screen.getByText("cell 2").style.width).toBe("100px");
    expect(first.parentElement?.style.width).toBe("400px");
    expect(first.parentElement?.style.paddingInlineStart).toBe("100px");
  });

  it("draws its gutter before its cells and its overlay over them", () => {
    render(
      <CalendarGridRow
        {...ROW}
        gutter="Sign"
        overlay={<i>now</i>}
      />,
    );

    const row = within(screen.getByRole("group", { name: "Days" }));

    expect(row.getByText("Sign")).toBeDefined();
    expect(row.getByText("now")).toBeDefined();
  });

  it("marks its days to scroll sideways, and the hours and their labels upward too", () => {
    const { container, rerender } = render(<CalendarGridRow {...ROW} />);
    const count = (attribute: string): number =>
      container.querySelectorAll(`[${attribute}]`).length;

    expect(
      [SIDEWAYS_ATTRIBUTE, HOURS_ATTRIBUTE, UPWARD_ATTRIBUTE].map((row) =>
        count(row),
      ),
    ).toStrictEqual([1, 0, 0]);

    rerender(
      <CalendarGridRow
        {...ROW}
        isHours
      />,
    );

    expect(
      [SIDEWAYS_ATTRIBUTE, HOURS_ATTRIBUTE, UPWARD_ATTRIBUTE].map((row) =>
        count(row),
      ),
    ).toStrictEqual([1, 1, 2]);
  });
});
