import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutLoading } from "./layout-loading";

import type { LayoutLoadingProperties } from "./layout-loading";
import type { DateRangeNavigation } from "@codebase/presentation";

function renderLoading(
  properties: Partial<LayoutLoadingProperties> = {},
): Readonly<{
  onDateChange: ReturnType<typeof vi.fn<(date: Date) => void>>;
  readNavigation: () => DateRangeNavigation | undefined;
}> {
  const onDateChange = vi.fn<(date: Date) => void>();
  const onNavigationChange = vi.fn<(navigation: DateRangeNavigation) => void>();

  render(
    <LayoutLoading
      anchor={new Date("2026-03-04T12:00:00.000Z")}
      layout="calendar-month"
      onDateChange={onDateChange}
      onNavigationChange={onNavigationChange}
      scale="month"
      timeZone="America/New_York"
      {...properties}
    />,
  );

  return {
    onDateChange,
    readNavigation: () => onNavigationChange.mock.lastCall?.[0],
  };
}

describe(LayoutLoading, () => {
  it("applies its class name", () => {
    render(
      <LayoutLoading
        anchor={new Date("2026-03-04T12:00:00.000Z")}
        className="layout-loading"
        layout="calendar-month"
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        scale="month"
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("layout-loading").className).toBe(
      "layout-loading",
    );
    expect(
      screen.getByRole("status", { name: "Loading events" }),
    ).toBeDefined();
  });

  it("marks itself contained unless the page scrolls", () => {
    renderLoading();

    expect(screen.getByTestId("layout-loading").dataset["contained"]).toBe("");

    cleanup();
    renderLoading({ isPageScrolling: true });

    expect(
      screen.getByTestId("layout-loading").dataset["contained"],
    ).toBeUndefined();
  });

  it.each([
    ["calendar-year", "2026"],
    ["calendar-month", "March 2026"],
    ["calendar-week", "March 1 - 7, 2026"],
    ["calendar-day", "Wednesday, March 4, 2026"],
    ["timeline", "March 2026"],
    ["table", "2026-03-01 – 2026-03-31"],
    ["charts", "2026-03-01 – 2026-03-31"],
  ] as const)(
    "titles the %s as the loaded layout does",
    async (layout, title) => {
      const { readNavigation } = renderLoading({ layout });

      await waitFor(() => {
        expect(readNavigation()?.title).toBe(title);
      });
    },
  );

  it.each([
    ["calendar-month", "2026-04"],
    ["calendar-week", "2026-03-11"],
    ["timeline", "2026-04"],
  ] as const)("steps the %s to the next period", async (layout, day) => {
    const { onDateChange, readNavigation } = renderLoading({ layout });

    await waitFor(() => {
      expect(readNavigation()).toBeDefined();
    });
    readNavigation()?.next();

    await waitFor(() => {
      expect(onDateChange.mock.lastCall?.[0].toISOString()).toContain(day);
    });
  });
});
