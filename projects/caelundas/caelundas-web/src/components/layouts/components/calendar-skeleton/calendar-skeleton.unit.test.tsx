import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { setViewportWidth } from "../../../../../testing/viewport";

import { CalendarSkeleton } from "./calendar-skeleton";
import { SkeletonCards } from "./components/skeleton-body/components/skeleton-cards/skeleton-cards";
import { SkeletonBody } from "./components/skeleton-body/skeleton-body";

describe(CalendarSkeleton, () => {
  it("applies its class name", () => {
    render(<CalendarSkeleton className="calendar-skeleton" />);

    expect(screen.getByTestId("calendar-skeleton").className).toBe(
      "calendar-skeleton",
    );
  });

  it("stands in for a month's grid on a wide page", () => {
    render(<CalendarSkeleton />);

    expect(screen.getByRole("status").dataset["layout"]).toBe("grid");
  });

  it("stands in for the table's list on a phone, which opens on it", () => {
    setViewportWidth(375);
    render(<CalendarSkeleton />);

    expect(screen.getByRole("status").dataset["layout"]).toBe("list");

    act(() => {
      setViewportWidth(1280);
    });

    expect(screen.getByRole("status").dataset["layout"]).toBe("grid");
  });

  it.each([
    ["month", "grid", "skeleton-month"],
    ["week", "columns", "skeleton-columns"],
    ["day", "columns", "skeleton-columns"],
    ["table", "list", "skeleton-table"],
    ["charts", "bars", "skeleton-bars"],
    ["totals", "cards", "skeleton-cards"],
    ["timeline", "timeline", "skeleton-timeline"],
  ] as const)(
    "takes the %s layout's skeleton when it is named",
    (name, shape, testId) => {
      render(<CalendarSkeleton layout={name} />);

      expect(screen.getByRole("status").dataset["layout"]).toBe(shape);
      expect(screen.getByRole("status").dataset["view"]).toBe(name);
      expect(screen.getByTestId(testId)).toBeDefined();
      expect(screen.getByTestId("skeleton-toolbar")).toBeDefined();
    },
  );

  it("draws a chart for the Charts and a card for each Totals metric", () => {
    const { rerender } = render(<CalendarSkeleton layout="charts" />);

    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);

    rerender(<CalendarSkeleton layout="totals" />);

    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });

  it("draws a column for each day a view shows", () => {
    const { rerender } = render(<CalendarSkeleton layout="week" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(7);

    rerender(<CalendarSkeleton layout="day" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(1);
  });

  it("keeps the view the link names whatever the width", () => {
    setViewportWidth(375);
    render(<CalendarSkeleton layout="week" />);

    expect(screen.getByRole("status").dataset["view"]).toBe("week");
  });

  it("is a busy status with a hidden label and nothing to press", () => {
    render(<CalendarSkeleton layout="table" />);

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
    render(<CalendarSkeleton layout="table" />);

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

      expect(screen.getAllByTestId("skeleton-month-day")).toHaveLength(42);
    });

    it.each([
      ["table", "skeleton-table"],
      ["timeline", "skeleton-timeline"],
      ["charts", "skeleton-bars"],
      ["totals", "skeleton-cards"],
      ["week", "skeleton-columns"],
      ["day", "skeleton-columns"],
    ] as const)("draws the %s layout's own stand-in", (layout, testId) => {
      render(<SkeletonBody layout={layout} />);

      expect(screen.getByTestId(testId)).toBeDefined();
    });
  });

  describe(SkeletonCards, () => {
    it("applies its class name", () => {
      render(<SkeletonCards className="skeleton-cards" />);

      expect(screen.getByTestId("skeleton-cards").className).toBe(
        "skeleton-cards",
      );
    });

    it("holds no box of its own", () => {
      render(<SkeletonCards />);

      expect(screen.getByTestId("skeleton-cards").style.display).toBe(
        "contents",
      );
    });

    it("draws six cards in the columns the Totals have", () => {
      render(<SkeletonCards />);

      const [grid] = screen.getByTestId("skeleton-cards").children;

      expect(grid?.children).toHaveLength(6);
      expect(grid?.className).toContain(
        "grid-cols-1 gap-4 overflow-hidden p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4",
      );
    });

    it("hides its blocks from a screen reader and names what is loading", () => {
      render(<SkeletonCards />);

      const [grid, label] = screen.getByTestId("skeleton-cards").children;

      expect(grid?.getAttribute("aria-hidden")).toBe("true");
      expect(label?.textContent).toBe("Loading totals");
      expect(label?.className).toBe("sr-only");
    });

    it("gives its announcement the id it is handed", () => {
      render(<SkeletonCards labelId="totals-label" />);

      expect(screen.getByText("Loading totals").id).toBe("totals-label");
    });
  });
});
