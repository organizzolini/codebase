import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventGroupDatabase } from "./event-group-database";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";

type GroupRow = Extract<TableRowModel, { kind: "group" }>;

function event(
  id: string,
  start: string,
  attributes: string[],
): CalendarEventRecord {
  const at = new Date(start);

  return createEventRecord({
    attributes: attributes.map((name) => ({
      depth: 1,
      id: name,
      name,
      names: ["Body", name],
      path: `body_${name.toLowerCase()}`,
    })),
    id,
    name: `Event ${id}`,
    start: at,
  });
}

const EVENTS = [
  event("a", "2026-03-04T10:00:00.000Z", ["Sun", "Mars"]),
  event("b", "2026-03-04T10:00:00.000Z", ["Sun"]),
  event("c", "2026-03-05T10:00:00.000Z", ["Sun"]),
];
const COLUMNS: TableColumn[] = [
  { id: "group", kind: "group", label: "Group" },
  { id: "name", kind: "name", label: "Name" },
  { id: "start", kind: "start", label: "Start" },
  { id: "attribute", kind: "attribute", label: "Body", prefix: "body" },
  { id: "empty", kind: "attribute", label: "Zodiac", prefix: "zodiac" },
];
const ROW: GroupRow = {
  // The API's count of the distinct values of each column, group column first.
  columnCounts: [0, 3, 2, 2, 0],
  depth: 2,
  expanded: true,
  id: "group-id",
  kind: "group",
  node: {
    children: [],
    count: 3,
    events: EVENTS,
    id: "group-id",
    key: "aspect",
    label: "Aspect",
    level: 1,
  },
};

const GROUP: TableColumn = { id: "group", kind: "group", label: "Group" };

function renderRow(
  row: GroupRow,
  nodeColors?: ReadonlyMap<string, string>,
): ReturnType<typeof vi.fn<(id: string) => void>> {
  const onToggle = vi.fn<(id: string) => void>();

  render(
    <>
      {COLUMNS.map((column, index) => (
        <EventGroupDatabase
          key={column.id}
          column={column}
          index={index}
          nodeColors={nodeColors}
          onToggle={onToggle}
          row={row}
        />
      ))}
    </>,
  );

  return onToggle;
}

describe(EventGroupDatabase, () => {
  it("applies its class name", () => {
    render(
      <EventGroupDatabase
        className="event-group-database"
        column={GROUP}
        index={0}
        row={ROW}
      />,
    );

    expect(screen.getByTestId("event-group-database").className).toBe(
      "event-group-database",
    );
  });

  it("tints its pill with the color of its attribute", () => {
    renderRow(ROW, new Map([["group-id", "rgb(255, 0, 0)"]]));

    const { background } = screen.getByRole("button", {
      name: "Aspect",
    }).style;

    expect(background).toContain("color-mix");
    expect(background).toContain("rgb(255, 0, 0)");
  });

  it("leaves its pill plain with colors off or no color for its attribute", () => {
    renderRow(ROW);

    expect(
      screen.getByRole("button", { name: "Aspect" }).style.background,
    ).toBe("");
  });

  it("leaves its pill plain when the legend lacks its attribute", () => {
    renderRow(ROW, new Map([["other", "red"]]));

    expect(
      screen.getByRole("button", { name: "Aspect" }).style.background,
    ).toBe("");
  });

  it("draws a wrapper for each column", () => {
    renderRow(ROW);

    expect(screen.getAllByTestId("event-group-database")).toHaveLength(5);
  });

  it("puts the group's label in one opaque pill in the group column, which is the button", () => {
    renderRow(ROW);

    const button = screen.getByRole("button", { name: "Aspect" });

    expect(button.className).toContain("bg-background");
    expect(button.className).toContain("rounded-md");
    expect(
      screen.getAllByTestId("event-group-database")[0]?.contains(button),
    ).toBe(true);
  });

  it("says how many distinct events the group has in the name column", () => {
    renderRow(ROW);

    expect(screen.getAllByTestId("event-group-database")[1]?.textContent).toBe(
      "3 distinct",
    );
  });

  it("says the distinct values the API counted for the group in each other column, and nothing for none", () => {
    renderRow(ROW);

    const cells = screen.getAllByTestId("event-group-database");

    expect(cells[2]?.textContent).toBe("2 distinct");
    expect(cells[3]?.textContent).toBe("2 distinct");
    expect(cells[4]?.textContent).toBe("");
  });

  it("indents the button by its depth", () => {
    renderRow(ROW);

    expect(screen.getByRole("button").style.marginLeft).toBe("2.5rem");
  });

  it("opens or closes the group by its id", () => {
    const onToggle = renderRow(ROW);

    fireEvent.click(screen.getByRole("button"));

    expect(onToggle).toHaveBeenCalledWith("group-id");
  });

  it("says it is closed when its events are hidden", () => {
    renderRow({ ...ROW, expanded: false });

    expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe(
      "false",
    );
  });
});
