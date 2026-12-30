import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../testing/calendar/calendar-records";

import { EventRowList } from "./event-row-list";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";

const RECORD: CalendarEventRecord = createEventRecord({
  color: "#f43f5e",
  id: "event-mars-square-saturn",
  name: "Mars Square Saturn",
  note: "Mars and Saturn stand ninety degrees apart",
  start: new Date("2026-03-03T10:00:00.000Z"),
  timezone: "America/New_York",
});

describe(EventRowList, () => {
  it("applies its class name", () => {
    render(
      <EventRowList
        className="event-row-list"
        label="Events"
        rows={[{ ongoing: true, record: RECORD }]}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("event-row-list").className).toBe(
      "event-row-list",
    );
    expect(screen.getByRole("region", { name: "Events" })).toBeDefined();
  });
});
