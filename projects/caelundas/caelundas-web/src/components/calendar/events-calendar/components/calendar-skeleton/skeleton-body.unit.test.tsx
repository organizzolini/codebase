import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonBody } from "./skeleton-body";

describe(SkeletonBody, () => {
  it("applies its class name", () => {
    render(
      <SkeletonBody
        className="skeleton-body"
        layout="month"
      />,
    );

    expect(screen.getByTestId("skeleton-body").className).toBe("skeleton-body");
  });

  it("draws six weeks of seven days for the month", () => {
    render(<SkeletonBody layout="month" />);

    expect(screen.getAllByTestId("skeleton-month-day")).toHaveLength(42);
  });

  it.each([
    ["table", "skeleton-table"],
    ["timeline", "skeleton-timeline"],
    ["charts", "skeleton-bars"],
    ["totals", "skeleton-cards"],
    ["week", "skeleton-columns"],
    ["day", "skeleton-columns"],
  ] as const)("draws the %s layout's own stand-in", (layout, testId) => {
    render(<SkeletonBody layout={layout} />);

    expect(screen.getByTestId(testId)).toBeDefined();
  });
});
