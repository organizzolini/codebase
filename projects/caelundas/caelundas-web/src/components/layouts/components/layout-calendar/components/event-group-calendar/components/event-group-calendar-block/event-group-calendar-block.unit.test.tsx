import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createRecord,
  createRootKey,
} from "../../../../../../../../../testing/calendar/calendar-records";

import { EventGroupCalendarBlock } from "./event-group-calendar-block";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

const GROUPING = [{ field: "tag:*", tags: ["a"] }, { field: "tag:s" }];

function nested(id: string, sub: string): CalendarEventRecord {
  return {
    ...createRecord(id, "2026-03-04T10:00:00Z", "2026-03-04T11:00:00Z", [
      "Aspect",
      "Sign",
    ]),
    groups: [
      [createRootKey("Aspect"), createRootKey("Sign")],
      [{ key: sub, label: sub, path: sub, rank: sub }],
    ],
  };
}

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
        fields={[]}
        group={GROUP}
        members={[EVENT]}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("event-group-calendar-block").className).toBe(
      "event-group-calendar-block",
    );
  });

  it("draws a pill alone when closed", () => {
    render(
      <EventGroupCalendarBlock
        expanded={false}
        fields={[]}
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
        fields={[]}
        group={GROUP}
        members={[EVENT]}
        timeZone="UTC"
        expanded
      />,
    );

    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(1);
  });

  it.each([
    [true, "open"],
    [false, "closed"],
  ])(
    "marks itself for the calendar to keep its color when expanded is %s",
    (expanded, state) => {
      render(
        <EventGroupCalendarBlock
          expanded={expanded}
          fields={[]}
          group={GROUP}
          members={[EVENT]}
          timeZone="UTC"
        />,
      );

      expect(
        screen.getByTestId("event-group-calendar-block").dataset["groupBlock"],
      ).toBe(state);
    },
  );

  it("draws the subgroups of its own group as blocks when open, whatever other groups its events fall in", () => {
    render(
      <EventGroupCalendarBlock
        fields={[]}
        group={{ id: "any", key: "id-Sign", label: "Sign" }}
        grouping={GROUPING}
        members={[nested("a", "Fire"), nested("b", "Earth")]}
        timeZone="UTC"
        expanded
      />,
    );

    expect(screen.getAllByTestId("calendar-group-pill")).toHaveLength(3);
  });
});
