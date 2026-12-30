import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventDatabase } from "./event-database";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const ROW: Extract<TableRowModel, { kind: "event" }> = {
  depth: 1,
  id: "event-id",
  kind: "event",
  position: 3,
  record: createEventRecord({
    id: "event-id",
    name: "Mars Conjunct Venus",
    start: AT,
  }),
};
const NAME: TableColumn = { id: "name", kind: "name", label: "Name" };
const START: TableColumn = { id: "start", kind: "start", label: "Start" };

describe(EventDatabase, () => {
  it("applies its class name", () => {
    render(
      <EventDatabase
        className="event-database"
        column={NAME}
        row={ROW}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("event-database").className).toBe(
      "event-database",
    );
  });

  it("names the event in the name column", () => {
    render(
      <EventDatabase
        column={NAME}
        row={ROW}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("event-database").textContent).toBe(
      "Mars Conjunct Venus",
    );
  });

  it("sits a time in an opaque pill", () => {
    render(
      <EventDatabase
        column={START}
        row={ROW}
        timeZone="UTC"
      />,
    );

    const pill = screen.getByTestId("table-time-pill");

    expect(pill.className).toContain("bg-background");
    expect(pill.textContent).toBe("Mar 4, 2026, 10:00 AM");
  });

  it("draws an attribute column's attributes as pills", () => {
    render(
      <EventDatabase
        column={{
          id: "body",
          kind: "attribute",
          label: "Body",
          prefix: "body",
        }}
        row={{
          ...ROW,
          record: {
            ...ROW.record,
            attributes: [
              {
                depth: 1,
                id: "sun",
                name: "Sun",
                names: ["Body", "Sun"],
                path: "body_sun",
              },
            ],
          },
        }}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("table-attribute-pill").textContent).toBe("Sun");
  });

  it("says the event's place in its list in the leading group or number column", () => {
    render(
      <EventDatabase
        column={{ id: "group", kind: "group", label: "Group" }}
        row={{ ...ROW, position: 26 }}
        timeZone="UTC"
      />,
    );

    const pill = screen.getByTestId("table-position-pill");

    expect(pill.textContent).toBe("26");
    expect(pill.className).toContain("tabular-nums");
    expect(pill.className).toContain("bg-background");
  });
});
