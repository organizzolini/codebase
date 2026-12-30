import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RangeNavigation } from "./range-navigation";

import type {
  DateRangeNavigation,
  DateRangeValue,
} from "@codebase/presentation";

describe(RangeNavigation, () => {
  it("applies its class name", () => {
    const onNavigationChange =
      vi.fn<(navigation: DateRangeNavigation) => void>();
    const onRangeChange = vi.fn<(range: DateRangeValue) => void>();

    render(
      <RangeNavigation
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="range-navigation"
        onNavigationChange={onNavigationChange}
        onRangeChange={onRangeChange}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("range-navigation").className).toBe(
      "range-navigation",
    );

    const [reported] = onNavigationChange.mock.lastCall ?? [];

    reported?.next();

    expect(reported?.title).toBe("2026-03-01 – 2026-03-31");
    expect(onRangeChange).toHaveBeenCalledWith({
      from: "2026-04-01",
      to: "2026-04-30",
    });
  });
});
