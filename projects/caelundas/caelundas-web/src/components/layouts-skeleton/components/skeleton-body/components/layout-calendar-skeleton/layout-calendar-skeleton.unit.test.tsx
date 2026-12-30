import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DEFAULT_ANCHOR } from "../../../../layouts-skeleton.constants";

import { LayoutCalendarSkeleton } from "./layout-calendar-skeleton";

const DAYS = {
  anchor: new Date("2026-12-30T12:00:00.000Z"),
  scale: "month",
  today: "2026-12-30",
} as const;

describe(LayoutCalendarSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarSkeleton
        className="layout-calendar-skeleton"
        days={DAYS}
      />,
    );

    expect(screen.getByTestId("layout-calendar-skeleton").className).toBe(
      "layout-calendar-skeleton",
    );
  });

  it("names the month, its weeks and its days, and marks today", () => {
    render(<LayoutCalendarSkeleton days={DAYS} />);

    expect(
      screen
        .getAllByTestId("skeleton-period")
        .map(({ textContent }) => textContent),
    ).toStrictEqual([
      "December",
      "Week 49",
      "Week 50",
      "Week 51",
      "Week 52",
      "Week 53",
    ]);

    const days = screen.getAllByTestId("layout-calendar-skeleton-day");

    expect(days).toHaveLength(35);
    expect(days[0]?.textContent).toBe("Sun 29");
    expect(days[0]?.dataset["outside"]).toBe("true");
    expect(days[2]?.dataset["outside"]).toBeUndefined();
    expect(days.at(-1)?.textContent).toBe("Sat 2");
    expect(
      days
        .filter((day) => day.querySelector(".bg-primary") !== null)
        .map((day) => day.textContent),
    ).toStrictEqual(["Wed 30"]);
  });

  it("draws pills in every day", () => {
    render(<LayoutCalendarSkeleton days={DAYS} />);

    for (const day of screen.getAllByTestId("layout-calendar-skeleton-day")) {
      expect(day.querySelectorAll("[data-slot=skeleton]")).toHaveLength(3);
    }
  });

  it("writes no date before one is known", () => {
    render(
      <LayoutCalendarSkeleton
        days={{ anchor: DEFAULT_ANCHOR, scale: "month", today: undefined }}
      />,
    );

    expect(screen.getByTestId("layout-calendar-skeleton").textContent).toBe("");
    expect(screen.getAllByTestId("layout-calendar-skeleton-day")).toHaveLength(
      35,
    );
  });
});
