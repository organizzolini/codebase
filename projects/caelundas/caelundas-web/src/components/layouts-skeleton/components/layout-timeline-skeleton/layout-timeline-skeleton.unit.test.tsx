import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutTimelineSkeleton } from "./layout-timeline-skeleton";
import { TIMELINE_ROWS } from "./layout-timeline-skeleton.constants";

const DAYS = {
  anchor: new Date("2026-12-30T12:00:00.000Z"),
  scale: "month",
  today: "2026-12-30",
} as const;

describe(LayoutTimelineSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutTimelineSkeleton
        className="layout-timeline-skeleton"
        days={DAYS}
      />,
    );

    expect(screen.getByTestId("layout-timeline-skeleton").className).toBe(
      "layout-timeline-skeleton",
    );
  });

  it("draws a group beside a bar for each row", () => {
    render(<LayoutTimelineSkeleton days={DAYS} />);

    expect(
      screen.getAllByTestId("layout-timeline-skeleton-group"),
    ).toHaveLength(TIMELINE_ROWS.length);
    expect(screen.getAllByTestId("layout-timeline-skeleton-row")).toHaveLength(
      TIMELINE_ROWS.length,
    );
  });

  it("names the days it covers over the rows, and marks today", () => {
    render(<LayoutTimelineSkeleton days={DAYS} />);

    expect(screen.getByText("W50 Dec 6 - 12")).toBeDefined();
    expect(screen.getByText("Tue 1")).toBeDefined();
    expect(screen.getByText("Wed 30").dataset["today"]).toBe("true");
    expect(screen.getByText("Groups")).toBeDefined();
  });

  it.each([
    ["day", 1],
    ["week", 2],
    ["month", 2],
    ["year", 3],
  ] as const)("stacks the headings of a %s over its columns", (scale, rows) => {
    render(<LayoutTimelineSkeleton days={{ ...DAYS, scale }} />);

    expect(
      screen.getAllByTestId("layout-timeline-skeleton-heading"),
    ).toHaveLength(rows);
  });

  it("scrolls the days to the one it opens on", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(3100);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    render(<LayoutTimelineSkeleton days={DAYS} />);

    expect(
      screen.getByTestId("layout-timeline-skeleton-axis").scrollLeft,
    ).toBeGreaterThan(2850);

    vi.restoreAllMocks();
  });

  it("draws blocks in place of days not known yet", () => {
    render(<LayoutTimelineSkeleton days={{ ...DAYS, today: undefined }} />);

    expect(
      screen.getByTestId("layout-timeline-skeleton-axis").textContent,
    ).toBe("");
  });

  it("indents each group by its depth", () => {
    render(<LayoutTimelineSkeleton days={DAYS} />);

    const [first, second] = screen
      .getAllByTestId("layout-timeline-skeleton-group")
      .map((group) => group.querySelector<HTMLElement>("[data-slot=skeleton]"));

    expect(first?.style.marginLeft).toBe("0rem");
    expect(second?.style.marginLeft).toBe("0.75rem");
  });

  it("has no interactive element", () => {
    render(<LayoutTimelineSkeleton days={DAYS} />);

    expect(
      screen
        .getByTestId("layout-timeline-skeleton")
        .querySelectorAll("button, a, input"),
    ).toHaveLength(0);
  });
});
