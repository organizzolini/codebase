import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../testing/calendar/calendar-records";

import { CalendarBlockSpans } from "./calendar-block-spans";

import type { CalendarEventGroup } from "../../../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";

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

const GROUP: CalendarEventGroup = {
  color: "#336699",
  events: [EARLY],
  id: "aspect",
  key: "aspect",
  label: "Aspect",
  rank: "aspect",
};

describe(CalendarBlockSpans, () => {
  it("draws a card per event when there are no subgroups", () => {
    render(
      <CalendarBlockSpans
        groups={[]}
        level={0}
        members={[EARLY, LATE]}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-block-group")).toBeNull();
  });

  it("draws a block per subgroup instead of the events, and the events inside it", () => {
    render(
      <CalendarBlockSpans
        groups={[GROUP, { ...GROUP, color: undefined, id: "other" }]}
        level={0}
        members={[EARLY]}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("calendar-block-group")).toHaveLength(2);
    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(2);
  });
});
