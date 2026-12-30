import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { YearNavigation } from "./year-navigation";

import type { DateRangeNavigation } from "@codebase/presentation";

describe(YearNavigation, () => {
  it("applies its class name", () => {
    const onDateChange = vi.fn<(date: Date) => void>();
    const onNavigationChange =
      vi.fn<(navigation: DateRangeNavigation) => void>();

    render(
      <YearNavigation
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="year-navigation"
        onDateChange={onDateChange}
        onNavigationChange={onNavigationChange}
      />,
    );

    expect(screen.getByTestId("year-navigation").className).toBe(
      "year-navigation",
    );

    const [reported] = onNavigationChange.mock.lastCall ?? [];

    reported?.next();

    expect(reported?.title).toBe("2026");
    expect(onDateChange).toHaveBeenCalledWith(
      new Date("2027-01-01T12:00:00.000Z"),
    );
  });
});
