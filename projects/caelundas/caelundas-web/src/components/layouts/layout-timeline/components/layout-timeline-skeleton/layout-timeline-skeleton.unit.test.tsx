import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutTimelineSkeleton } from "./layout-timeline-skeleton";
import { TIMELINE_ROWS } from "./layout-timeline-skeleton.constants";

describe(LayoutTimelineSkeleton, () => {
  it("applies its class name", () => {
    render(<LayoutTimelineSkeleton className="layout-timeline-skeleton" />);

    expect(screen.getByTestId("layout-timeline-skeleton").className).toContain(
      "layout-timeline-skeleton",
    );
  });

  it("draws a group beside a bar for each row", () => {
    render(<LayoutTimelineSkeleton />);

    expect(
      screen.getAllByTestId("layout-timeline-skeleton-group"),
    ).toHaveLength(TIMELINE_ROWS.length);
    expect(screen.getAllByTestId("layout-timeline-skeleton-row")).toHaveLength(
      TIMELINE_ROWS.length,
    );
  });

  it("indents each group by its depth", () => {
    render(<LayoutTimelineSkeleton />);

    const [first, second] = screen
      .getAllByTestId("layout-timeline-skeleton-group")
      .map((group) => group.querySelector<HTMLElement>("[data-slot=skeleton]"));

    expect(first?.style.marginLeft).toBe("0rem");
    expect(second?.style.marginLeft).toBe("0.75rem");
  });

  it("has no interactive element", () => {
    render(<LayoutTimelineSkeleton />);

    expect(
      screen
        .getByTestId("layout-timeline-skeleton")
        .querySelectorAll("button, a, input"),
    ).toHaveLength(0);
  });
});
