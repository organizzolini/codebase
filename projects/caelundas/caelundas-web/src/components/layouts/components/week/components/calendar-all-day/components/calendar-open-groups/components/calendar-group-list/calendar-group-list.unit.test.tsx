import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { CalendarGroupList } from "./calendar-group-list";

const EVENTS = [
  createRecord("a", "2026-03-03T10:00:00Z"),
  createRecord("b", "2026-03-03T11:00:00Z"),
  createRecord("c", "2026-03-03T12:00:00Z"),
];

describe(CalendarGroupList, () => {
  it("applies its class name", () => {
    render(
      <CalendarGroupList
        className="calendar-group-list"
        events={EVENTS}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-group-list").className).toContain(
      "calendar-group-list",
    );
  });

  it("wraps its pills inline, each outlined", () => {
    render(
      <CalendarGroupList
        events={EVENTS}
        timeZone="UTC"
      />,
    );

    const list = screen.getByTestId("calendar-group-list");

    expect(list.className).toContain("flex-wrap");
    expect(list.className).not.toContain("flex-col");
    expect(list.querySelector("li")?.className).toContain("border");
  });

  it("lists every event with its time", () => {
    render(
      <CalendarGroupList
        events={EVENTS}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(3);
    expect(screen.getByText("10:00 AM")).toBeDefined();
  });

  it("leaves out the times when asked", () => {
    render(
      <CalendarGroupList
        events={EVENTS}
        showTime={false}
        timeZone="UTC"
      />,
    );

    expect(screen.queryByText("10:00 AM")).toBeNull();
  });

  it("lists every event, with no +N more", () => {
    render(
      <CalendarGroupList
        events={EVENTS}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(
      EVENTS.length,
    );
    expect(screen.queryByRole("button", { name: /more/ })).toBeNull();
  });

  it("writes each event's start and end instead of its time, wrapping the pill, when asked for the range", () => {
    render(
      <CalendarGroupList
        events={[
          createRecord("a", "2026-03-03T10:00:00Z", "2026-03-03T11:30:00Z"),
        ]}
        timeZone="UTC"
        showRange
      />,
    );

    expect(screen.queryByText("10:00 AM")).toBeNull();
    expect(screen.getByText(/10:00 AM/u)).toBeDefined();
    expect(screen.getByText(/11:30 AM/u)).toBeDefined();
  });
});
