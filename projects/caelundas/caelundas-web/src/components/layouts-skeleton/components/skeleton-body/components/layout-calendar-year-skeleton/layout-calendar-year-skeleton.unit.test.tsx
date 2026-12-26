import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutCalendarYearSkeleton } from "./layout-calendar-year-skeleton";

describe(LayoutCalendarYearSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarYearSkeleton className="layout-calendar-year-skeleton" />,
    );

    expect(screen.getByTestId("layout-calendar-year-skeleton").className).toBe(
      "layout-calendar-year-skeleton",
    );
  });
});
