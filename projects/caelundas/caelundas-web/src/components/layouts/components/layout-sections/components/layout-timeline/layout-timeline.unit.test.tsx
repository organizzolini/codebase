import { fireEvent, render, screen } from "@testing-library/react";
import { assert, describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../testing/api/query-client";

import { LayoutTimeline } from "./layout-timeline";

import type { DayOpener } from "../../../layout-calendar/layout-calendar.types";

describe(LayoutTimeline, () => {
  it("applies its class name", () => {
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        className="layout-timeline"
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("layout-timeline").className).toBe(
      "layout-timeline",
    );
  });

  it("lets a swipe that starts on a bar scroll", () => {
    const { container } = render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(container.innerHTML).toContain("[data-slot=gantt-bar]]:touch-auto");
  });

  it("names the tree column Groups", () => {
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByText("Groups")).toBeDefined();
    expect(screen.queryByText("Resources")).toBeNull();
  });

  it("draws every event in one row when not grouped, titling its period", () => {
    const onNavigationChange = vi.fn();
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={onNavigationChange}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByText("All events")).toBeDefined();
    expect(onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "March 2026" }),
    );
  });

  it("zooms a phone's day in", () => {
    const onNavigationChange = vi.fn();
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={onNavigationChange}
        scale="day"
        timeZone="America/New_York"
        tree={null}
        compact
      />,
      { wrapper: createQueryWrapper() },
    );

    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));

    expect(onNavigationChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ title: "Sunday, March 15, 2026" }),
    );
  });

  it("shows its dates over a skeleton of its rows when it is grouped and the load's tree has not landed", () => {
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: ["body"] }}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(
      screen.getByTestId("layout-timeline").getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByTestId("layout-timeline-skeleton")).toBeDefined();
    expect(screen.getByText("Sun 15")).toBeDefined();
  });

  it("heads its dates with their year and halves, and opens another scale from their menu", () => {
    const onOpenDay = vi.fn<DayOpener>();
    render(
      <LayoutTimeline
        anchor={new Date("2026-03-15T12:00:00.000Z")}
        events={[]}
        grouping={{ levels: [] }}
        onDateChange={() => {}}
        onNavigationChange={() => {}}
        onOpenDay={onOpenDay}
        scale="year"
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByText("H1 2026")).toBeDefined();
    expect(screen.getByText("Q1 2026")).toBeDefined();

    const axis = document.querySelector("[data-gantt-axis]");
    assert.exists(axis);
    vi.spyOn(axis, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 1200, 32),
    );
    // A finger's width into February, by the axis's own dates.
    fireEvent.pointerDown(screen.getByText("H1 2026"), {
      button: 2,
      clientX: 110,
    });
    fireEvent.contextMenu(screen.getByText("H1 2026"), { clientX: 110 });
    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("month", "2026-02-03");
  });
});
