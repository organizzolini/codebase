import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EventTimelineCard } from "./event-timeline-card";

import type { TimelineBar } from "../../../../layouts/layout-timeline/layout-timeline.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { GanttRenderEventProps } from "@codebase/presentation";

function occurrence(
  records: CalendarEventRecord[],
  title = "Title",
): GanttRenderEventProps<TimelineBar>["occurrence"] {
  return {
    end: new Date("2026-03-04T10:00:00Z"),
    event: { data: { records }, title },
    start: new Date("2026-03-04T10:00:00Z"),
  } as unknown as GanttRenderEventProps<TimelineBar>["occurrence"];
}

function record(id: string): CalendarEventRecord {
  const at = new Date("2026-03-04T10:00:00Z");

  return {
    color: null,
    durationMinutes: 0,
    end: at,
    groups: [],
    id,
    name: `Event ${id}`,
    note: "",
    start: at,
    tags: [],
    timezone: "UTC",
  };
}

describe(EventTimelineCard, () => {
  it("applies its class name", () => {
    render(
      <EventTimelineCard
        className="event-timeline-card"
        occurrence={occurrence([record("a")])}
      />,
    );

    expect(screen.getByTestId("event-card").className).toContain(
      "event-timeline-card",
    );
  });

  it("says an event the way it is said everywhere", () => {
    render(<EventTimelineCard occurrence={occurrence([record("a")])} />);

    expect(screen.getByText("Event a")).toBeDefined();
  });

  it("says how many events a count stands for", () => {
    render(
      <EventTimelineCard occurrence={occurrence([record("a"), record("b")])} />,
    );

    expect(screen.getByText("2 events")).toBeDefined();
    expect(screen.getByText("Click to list them.")).toBeDefined();
  });

  it("says a bar's title when it holds no events", () => {
    render(<EventTimelineCard occurrence={occurrence([], "A row")} />);

    expect(screen.getByText("A row")).toBeDefined();
  });
});
