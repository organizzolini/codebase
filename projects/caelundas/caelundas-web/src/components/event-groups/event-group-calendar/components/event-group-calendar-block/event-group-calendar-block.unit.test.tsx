import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";

import { EventGroupCalendarBlock } from "./event-group-calendar-block";

const EVENT = createRecord(
  "early",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);
const GROUP = { id: "aspect", key: "aspect", label: "Aspect" };

describe(EventGroupCalendarBlock, () => {
  it("applies its class name", () => {
    render(
      <EventGroupCalendarBlock
        className="event-group-calendar-block"
        expanded={false}
        group={GROUP}
        members={[EVENT]}
        timeZone="UTC"
      />,
    );

    expect(
      screen.getByTestId("event-group-calendar-block").className,
    ).toContain("event-group-calendar-block");
  });

  it("draws a pill alone when closed", () => {
    render(
      <EventGroupCalendarBlock
        expanded={false}
        group={GROUP}
        members={[EVENT]}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-group-block-label")).toBeDefined();
    expect(screen.queryByTestId("calendar-group-block-body")).toBeNull();
  });

  it("draws its events as cards beneath its pill when open", () => {
    render(
      <EventGroupCalendarBlock
        group={GROUP}
        members={[EVENT]}
        timeZone="UTC"
        expanded
      />,
    );

    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(1);
  });
});
