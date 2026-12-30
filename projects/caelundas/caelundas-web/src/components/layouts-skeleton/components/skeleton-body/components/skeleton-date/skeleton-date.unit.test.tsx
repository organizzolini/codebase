import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkeletonDate } from "./skeleton-date";

describe(SkeletonDate, () => {
  it("applies its class name", () => {
    render(
      <SkeletonDate
        className="skeleton-date"
        label="Wed 30"
      />,
    );

    expect(screen.getByTestId("skeleton-date").className).toBe("skeleton-date");
  });

  it("writes the date, filled in when it is today's", () => {
    const { rerender } = render(<SkeletonDate label="Wed 30" />);

    expect(screen.getByText("Wed 30").className).not.toContain("bg-primary");

    rerender(
      <SkeletonDate
        label="Wed 30"
        isToday
      />,
    );

    expect(screen.getByText("Wed 30").className).toContain("bg-primary");
  });

  it("draws a block in place of a date not known yet", () => {
    render(<SkeletonDate label={undefined} />);

    const date = screen.getByTestId("skeleton-date");

    expect(date.textContent).toBe("");
    expect(date.querySelectorAll("[data-slot=skeleton]")).toHaveLength(1);
  });
});
