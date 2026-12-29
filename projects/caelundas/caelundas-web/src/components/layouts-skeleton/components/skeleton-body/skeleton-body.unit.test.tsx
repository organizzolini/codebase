import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonBody } from "./skeleton-body";

describe(SkeletonBody, () => {
  it("applies its class name", () => {
    render(
      <SkeletonBody
        className="skeleton-body"
        layout="calendar-month"
      />,
    );

    expect(screen.getByTestId("skeleton-body").className).toBe("skeleton-body");
  });

  it("draws six weeks of seven days for the month", () => {
    render(<SkeletonBody layout="calendar-month" />);

    expect(screen.getAllByTestId("layout-calendar-skeleton-day")).toHaveLength(
      42,
    );
  });

  it("draws four rows of three months for the year", () => {
    render(<SkeletonBody layout="calendar-year" />);

    expect(
      screen.getAllByTestId("layout-calendar-year-skeleton-month"),
    ).toHaveLength(12);
  });

  it.each([
    ["list", "layout-database-list-skeleton"],
    ["table", "layout-database-table-skeleton"],
    ["timeline", "layout-timeline-skeleton"],
    ["charts", "layout-skeleton"],
    ["totals", "layout-skeleton"],
    ["calendar-week", "skeleton-columns"],
    ["calendar-day", "skeleton-columns"],
  ] as const)("draws the %s layout's own stand-in", (layout, testId) => {
    render(<SkeletonBody layout={layout} />);

    expect(screen.getByTestId(testId)).toBeDefined();
  });

  it("draws an empty body for the skyfield layout", () => {
    render(<SkeletonBody layout="skyfield" />);

    expect(screen.getByTestId("skeleton-body").textContent).toBe("");
  });
});
