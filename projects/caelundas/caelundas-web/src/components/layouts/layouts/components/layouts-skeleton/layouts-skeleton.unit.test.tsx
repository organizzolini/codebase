import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { setViewportWidth } from "../../../../../../testing/viewport";

import { LayoutsSkeleton } from "./layouts-skeleton";
import { SkeletonBody } from "./skeleton-body";

describe(LayoutsSkeleton, () => {
  it("applies its class name", () => {
    render(<LayoutsSkeleton className="calendar-skeleton" />);

    expect(screen.getByTestId("calendar-skeleton").className).toBe(
      "calendar-skeleton",
    );
  });

  it("stands in for a month's grid on a wide page", () => {
    render(<LayoutsSkeleton />);

    expect(screen.getByRole("status").dataset["layout"]).toBe("grid");
  });

  it("stands in for the table's list on a phone, which opens on it", () => {
    setViewportWidth(375);
    render(<LayoutsSkeleton />);

    expect(screen.getByRole("status").dataset["layout"]).toBe("list");

    act(() => {
      setViewportWidth(1280);
    });

    expect(screen.getByRole("status").dataset["layout"]).toBe("grid");
  });

  it.each([
    ["month", "grid", "layout-calendar-skeleton"],
    ["week", "columns", "skeleton-columns"],
    ["day", "columns", "skeleton-columns"],
    ["table", "list", "layout-database-table-skeleton"],
    ["charts", "bars", "layout-skeleton"],
    ["totals", "cards", "layout-skeleton"],
    ["timeline", "timeline", "layout-timeline-skeleton"],
  ] as const)(
    "takes the %s layout's skeleton when it is named",
    (name, shape, testId) => {
      render(<LayoutsSkeleton layout={name} />);

      expect(screen.getByRole("status").dataset["layout"]).toBe(shape);
      expect(screen.getByRole("status").dataset["view"]).toBe(name);
      expect(screen.getByTestId(testId)).toBeDefined();
      expect(screen.getByTestId("skeleton-toolbar")).toBeDefined();
    },
  );

  it("draws a chart for the Charts and a card for each Totals metric", () => {
    const { rerender } = render(<LayoutsSkeleton layout="charts" />);

    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);

    rerender(<LayoutsSkeleton layout="totals" />);

    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });

  it("draws a column for each day a view shows", () => {
    const { rerender } = render(<LayoutsSkeleton layout="week" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(7);

    rerender(<LayoutsSkeleton layout="day" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(1);
  });

  it("keeps the view the link names whatever the width", () => {
    setViewportWidth(375);
    render(<LayoutsSkeleton layout="week" />);

    expect(screen.getByRole("status").dataset["view"]).toBe("week");
  });

  it("is a busy status with a hidden label and nothing to press", () => {
    render(<LayoutsSkeleton layout="table" />);

    const status = screen.getByRole("status", { name: "Loading events" });

    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.querySelector(".sr-only")?.textContent).toBe(
      "Loading events",
    );
    expect(
      status.querySelectorAll("button, a, input, [tabindex]"),
    ).toHaveLength(0);
  });

  it("stills its pulse for a reader who wants less motion", () => {
    render(<LayoutsSkeleton layout="table" />);

    expect(screen.getByRole("status").className).toContain(
      "motion-reduce:[&_[data-slot=skeleton]]:animate-none",
    );
  });

  describe(SkeletonBody, () => {
    it("applies its class name", () => {
      render(
        <SkeletonBody
          className="skeleton-body"
          layout="month"
        />,
      );

      expect(screen.getByTestId("skeleton-body").className).toBe(
        "skeleton-body",
      );
    });

    it("draws six weeks of seven days for the month", () => {
      render(<SkeletonBody layout="month" />);

      expect(
        screen.getAllByTestId("layout-calendar-skeleton-day"),
      ).toHaveLength(42);
    });

    it.each([
      ["table", "layout-database-table-skeleton"],
      ["timeline", "layout-timeline-skeleton"],
      ["charts", "layout-skeleton"],
      ["totals", "layout-skeleton"],
      ["week", "skeleton-columns"],
      ["day", "skeleton-columns"],
    ] as const)("draws the %s layout's own stand-in", (layout, testId) => {
      render(<SkeletonBody layout={layout} />);

      expect(screen.getByTestId(testId)).toBeDefined();
    });
  });
});
