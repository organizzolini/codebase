import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonBody } from "./skeleton-body";

const DAYS = {
  anchor: new Date("2026-12-30T12:00:00.000Z"),
  scale: "month",
  today: "2026-12-30",
} as const;

describe(SkeletonBody, () => {
  it("applies its class name", () => {
    render(
      <SkeletonBody
        className="skeleton-body"
        days={DAYS}
        layout="calendar-month"
      />,
    );

    expect(screen.getByTestId("skeleton-body").className).toBe("skeleton-body");
  });

  it("draws every day of the month's weeks", () => {
    render(
      <SkeletonBody
        days={DAYS}
        layout="calendar-month"
      />,
    );

    expect(screen.getAllByTestId("layout-calendar-skeleton-day")).toHaveLength(
      35,
    );
  });

  it("draws four rows of three months for the year", () => {
    render(
      <SkeletonBody
        days={DAYS}
        layout="calendar-year"
      />,
    );

    expect(
      screen.getAllByTestId("layout-calendar-year-skeleton-month"),
    ).toHaveLength(12);
  });

  it.each([
    ["list", "layout-database-cards-skeleton"],
    ["grid", "layout-database-cards-skeleton"],
    ["table", "layout-database-table-skeleton"],
    ["timeline", "layout-timeline-skeleton"],
    ["charts", "layout-skeleton"],
    ["totals", "layout-skeleton"],
    ["calendar-week", "skeleton-columns"],
    ["calendar-day", "skeleton-columns"],
  ] as const)("draws the %s layout's own stand-in", (layout, testId) => {
    render(
      <SkeletonBody
        days={DAYS}
        layout={layout}
      />,
    );

    expect(screen.getByTestId(testId)).toBeDefined();
  });

  it("draws an empty body for the skyfield layout", () => {
    render(
      <SkeletonBody
        days={DAYS}
        layout="skyfield"
      />,
    );

    expect(screen.getByTestId("skeleton-body").textContent).toBe("");
  });
});
