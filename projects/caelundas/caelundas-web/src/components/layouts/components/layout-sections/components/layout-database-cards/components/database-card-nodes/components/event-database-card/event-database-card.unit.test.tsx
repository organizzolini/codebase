import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { EventDatabaseCard } from "./event-database-card";

import type {
  TableColumn,
  TableRowModel,
} from "../../../../../layout-database-table/layout-database-table.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const ROW: Extract<TableRowModel, { kind: "event" }> = {
  depth: 1,
  id: "event-id",
  kind: "event",
  position: 3,
  record: createEventRecord({
    attributes: [
      {
        depth: 1,
        id: "body-mars",
        name: "Mars",
        names: ["Body", "Mars"],
        path: "body_mars",
      },
    ],
    id: "event-id",
    name: "Mars Conjunct Venus",
    start: AT,
  }),
};
const COLUMNS: readonly TableColumn[] = [
  { id: "group", kind: "group", label: "Group" },
  { id: "start", kind: "start", label: "Start" },
  { id: "name", kind: "name", label: "Name" },
  { id: "body", kind: "attribute", label: "Body", prefix: "body" },
  { id: "sign", kind: "attribute", label: "Sign", prefix: "sign" },
];

describe(EventDatabaseCard, () => {
  it("applies its class name", () => {
    render(
      <EventDatabaseCard
        className="event-database-card"
        columns={COLUMNS}
        row={ROW}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("event-database-card").className).toBe(
      "event-database-card",
    );
  });

  it("leads with the name, then labels each other column it has a value for", () => {
    render(
      <EventDatabaseCard
        columns={COLUMNS}
        row={ROW}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByTestId("event-database")[0]?.textContent).toBe(
      "Mars Conjunct Venus",
    );
    expect(
      screen.getAllByRole("term").map((term) => term.textContent),
    ).toStrictEqual(["Start", "Body"]);
    expect(screen.getAllByRole("definition").at(-1)?.textContent).toContain(
      "Mars",
    );
  });

  it("leaves out the name when its column is not picked", () => {
    render(
      <EventDatabaseCard
        columns={COLUMNS.filter(({ kind }) => kind !== "name")}
        row={ROW}
        timeZone="UTC"
      />,
    );

    expect(screen.queryByText("Mars Conjunct Venus")).toBeNull();
  });
});
