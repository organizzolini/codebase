import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { groupNode } from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";
import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";

import { CalendarBlockSpans } from "./calendar-block-spans";

const EARLY = createRecord(
  "early",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);
const LATE = createRecord(
  "late",
  "2026-03-04T13:00:00Z",
  "2026-03-04T14:00:00Z",
);

const GROUP = groupNode({
  color: "#336699",
  events: [EARLY],
  id: "aspect",
  label: "Aspect",
  rank: "aspect",
});

describe(CalendarBlockSpans, () => {
  it("applies its class name", () => {
    render(
      <CalendarBlockSpans
        className="calendar-block-spans"
        groups={[]}
        members={[]}
        place="ba"
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-block-spans").className).toBe(
      "calendar-block-spans",
    );
  });

  it("draws a card per event when there are no subgroups", () => {
    render(
      <CalendarBlockSpans
        groups={[]}
        members={[EARLY, LATE]}
        place="ba"
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-block-group")).toBeNull();
  });

  it("draws a closed card per subgroup instead of the events, and the events of the one open in its place", () => {
    const toggle = vi.fn<(place: string, id: string) => void>();

    render(
      <CalendarGroupsContext
        value={{
          colorOf: undefined,
          expanded: new Set(["ba/0:aspect"]),
          failed: new Set(),
          fields: [],
          groupColors: undefined,
          grouping: { levels: [] },
          groups: null,
          icons: false,
          setPlaces: () => {},
          spans: undefined,
          toggle,
        }}
      >
        <CalendarBlockSpans
          groups={[
            { ...GROUP, id: "/0:aspect" },
            { ...GROUP, color: undefined, id: "/0:other" },
          ]}
          members={[EARLY]}
          place="ba"
          timeZone="UTC"
        />
      </CalendarGroupsContext>,
    );

    const pills = screen.getAllByTestId("calendar-group-pill");

    expect(
      pills.map((pill) => pill.getAttribute("aria-expanded")),
    ).toStrictEqual(["true", "false"]);
    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(1);

    fireEvent.click(pills[1] ?? document.body);

    expect(toggle.mock.calls).toStrictEqual([["ba", "/0:other"]]);
  });
});
