import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarAllDayCell } from "./calendar-all-day-cell";

import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const GROUPS: EventGroupNode[] = [
  {
    children: [],
    color: undefined,
    count: 2,
    events: [],
    id: "/0:Aspect",
    key: "Aspect",
    label: "Aspect",
    level: 0,
  },
];
const CELL = { place: "a2026-03-03", timeZone: "UTC" };

describe(CalendarAllDayCell, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDayCell
        {...CELL}
        className="calendar-all-day-cell"
        groups={GROUPS}
        mode="grouped"
      />,
    );

    expect(screen.getByTestId("calendar-all-day-cell").className).toBe(
      "calendar-all-day-cell",
    );
  });

  it("draws three placeholders until its groups are read", () => {
    render(
      <CalendarAllDayCell
        {...CELL}
        groups={null}
        mode="contracted"
      />,
    );

    expect(
      screen.getByTestId("layout-group-placeholder").children,
    ).toHaveLength(3);
  });

  it("draws icon pills when contracted, and named ones otherwise", () => {
    const { rerender } = render(
      <CalendarAllDayCell
        {...CELL}
        groups={GROUPS}
        mode="contracted"
      />,
    );

    expect(screen.getByTestId("calendar-all-day-icons")).toBeDefined();

    rerender(
      <CalendarAllDayCell
        {...CELL}
        groups={GROUPS}
        mode="grouped"
      />,
    );

    expect(screen.queryByTestId("calendar-all-day-icons")).toBeNull();
    expect(screen.getByTestId("calendar-group-pill")).toBeDefined();
  });
});
