import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_ANCHOR } from "../../../../layouts-skeleton.constants";

import { LayoutCalendarYearSkeleton } from "./layout-calendar-year-skeleton";

const DAYS = {
  anchor: new Date("2026-12-30T12:00:00.000Z"),
  scale: "month",
  today: "2026-12-30",
} as const;

describe(LayoutCalendarYearSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarYearSkeleton
        className="layout-calendar-year-skeleton"
        days={DAYS}
      />,
    );

    expect(screen.getByTestId("layout-calendar-year-skeleton").className).toBe(
      "layout-calendar-year-skeleton",
    );
  });

  it("names the year, its halves, quarters and months, and marks this month", () => {
    render(<LayoutCalendarYearSkeleton days={DAYS} />);

    expect(
      screen
        .getAllByTestId("skeleton-period")
        .map(({ textContent }) => textContent),
    ).toStrictEqual(["2026", "H1", "Q1", "Q2", "H2", "Q3", "Q4"]);

    const months = screen.getAllByTestId("layout-calendar-year-skeleton-month");

    expect(months).toHaveLength(12);
    expect(months[0]?.textContent).toBe("January");
    expect(months[0]?.querySelectorAll("[data-slot=skeleton]")).toHaveLength(3);
    expect(screen.getByText("December").className).toContain("bg-primary");
  });

  it("writes no date before one is known", () => {
    render(
      <LayoutCalendarYearSkeleton
        days={{ anchor: DEFAULT_ANCHOR, scale: "month", today: undefined }}
      />,
    );

    expect(
      screen.getByTestId("layout-calendar-year-skeleton").textContent,
    ).toBe("");
  });
});
