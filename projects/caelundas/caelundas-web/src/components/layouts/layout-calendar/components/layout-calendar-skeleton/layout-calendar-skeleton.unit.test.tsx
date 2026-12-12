import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutCalendarSkeleton } from "./layout-calendar-skeleton";

describe(LayoutCalendarSkeleton, () => {
  it("applies its class name", () => {
    render(<LayoutCalendarSkeleton className="layout-calendar-skeleton" />);

    expect(screen.getByTestId("layout-calendar-skeleton").className).toContain(
      "layout-calendar-skeleton",
    );
  });

  it("draws six weeks of seven days", () => {
    render(<LayoutCalendarSkeleton />);

    expect(screen.getAllByTestId("layout-calendar-skeleton-day")).toHaveLength(
      42,
    );
  });

  it("gives each day a number and, in turn, bars for its events", () => {
    render(<LayoutCalendarSkeleton />);

    const days = screen.getAllByTestId("layout-calendar-skeleton-day");

    expect(days[0]?.children).toHaveLength(3);
    expect(days[3]?.children).toHaveLength(1);
    expect(days[0]?.querySelectorAll("button, a, input")).toHaveLength(0);
  });

  it("keys every bar apart, though a day may hold two of one width", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<LayoutCalendarSkeleton />);

    expect(spy).not.toHaveBeenCalled();

    spy.mockRestore();
  });
});
