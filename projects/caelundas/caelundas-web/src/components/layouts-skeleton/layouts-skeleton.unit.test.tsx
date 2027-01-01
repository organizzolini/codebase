import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { setViewportWidth } from "../../../testing/browser/viewport";

import { LayoutsSkeleton } from "./layouts-skeleton";

describe(LayoutsSkeleton, () => {
  it("applies its class name", () => {
    render(<LayoutsSkeleton className="layouts-skeleton" />);

    expect(screen.getByTestId("layouts-skeleton").className).toBe(
      "layouts-skeleton",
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
    ["calendar-month", "grid", "layout-calendar-skeleton"],
    ["calendar-week", "columns", "skeleton-columns"],
    ["calendar-day", "columns", "skeleton-columns"],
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

  it("draws no toolbar where the link floats the query bar", () => {
    render(<LayoutsSkeleton isCompact />);

    expect(screen.queryByTestId("skeleton-toolbar")).toBeNull();
  });

  it("heads a timeline of the link's year with its halves and quarters", () => {
    render(
      <LayoutsSkeleton
        layout="timeline"
        rules={[
          {
            field: "date",
            operator: "IS",
            values: ["2026-01-01", "2026-12-31"],
          },
        ]}
      />,
    );

    expect(screen.getByText("H2 2026")).toBeDefined();
    expect(screen.getByText("Q4 2026")).toBeDefined();
  });

  it("draws a chart for the Charts and a card for each Totals metric", () => {
    const { rerender } = render(<LayoutsSkeleton layout="charts" />);

    expect(screen.getAllByTestId("skeleton-chart-card")).toHaveLength(4);

    rerender(<LayoutsSkeleton layout="totals" />);

    expect(screen.getAllByTestId("skeleton-total-card")).toHaveLength(6);
  });

  it("draws a column for each day a view shows", () => {
    const { rerender } = render(<LayoutsSkeleton layout="calendar-week" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(7);

    rerender(<LayoutsSkeleton layout="calendar-day" />);

    expect(screen.getAllByTestId("skeleton-column")).toHaveLength(1);
  });

  it("keeps the view the link names whatever the width", () => {
    setViewportWidth(375);
    render(<LayoutsSkeleton layout="calendar-week" />);

    expect(screen.getByRole("status").dataset["view"]).toBe("calendar-week");
  });

  it("hydrates the build's month, then takes the layout the link names", () => {
    const container = document.createElement("div");
    const onRecoverableError = vi.fn<(error: unknown) => void>();

    document.body.append(container);
    container.innerHTML = renderToString(<LayoutsSkeleton />);

    render(<LayoutsSkeleton layout="table" />, {
      container,
      hydrate: true,
      onRecoverableError,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(screen.getByRole("status").dataset["view"]).toBe("table");
  });

  it.each([
    ["calendar-year", "March"],
    ["calendar-month", "Tue 10"],
    ["calendar-week", "Tue 10"],
    ["calendar-day", "Sun 8"],
    ["timeline", "Tue 10"],
  ] as const)("writes the link's dates in the %s", (layout, date) => {
    render(
      <LayoutsSkeleton
        layout={layout}
        rules={[
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-08", "2026-03-14"],
          },
        ]}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain(date);
  });

  it("writes no date in the shell the build draws, whose day is not the reader's", () => {
    expect(renderToString(<LayoutsSkeleton />)).not.toMatch(
      /(Sun|Mon|Tue|Wed|Thu|Fri|Sat) \d|Week \d/u,
    );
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
});
