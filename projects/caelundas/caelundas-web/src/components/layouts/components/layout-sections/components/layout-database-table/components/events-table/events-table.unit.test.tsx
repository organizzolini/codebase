import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventsTable } from "./events-table";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";

const AT = new Date("2026-03-04T10:00:00.000Z");
const COLUMNS: TableColumn[] = [
  { id: "name", kind: "name", label: "Name" },
  { id: "start", kind: "start", label: "Start" },
];
const ROWS: TableRowModel[] = [
  {
    depth: 0,
    id: "event-id",
    kind: "event",
    position: 1,
    record: createEventRecord({
      id: "event-id",
      name: "Mars Conjunct Venus",
      start: AT,
    }),
  },
  {
    depth: 1,
    groupId: "group-id",
    id: "group-id|more",
    kind: "more",
    next: 7,
    remaining: 7,
    shown: 25,
    total: 32,
  },
];

const GROUP: TableRowModel = {
  // The API's count of the distinct values of each column, group column first.
  columnCounts: [0, 2],
  depth: 2,
  expanded: true,
  id: "group-id",
  kind: "group",
  node: {
    children: [],
    count: 3,
    events: [],
    id: "group-id",
    key: "aspect",
    label: "Aspect",
    level: 1,
  },
};

/** The rows of the body, under the column heads. */
function getBodyRows(): HTMLElement[] {
  return within(screen.getByTestId("results-table-body")).getAllByRole("row");
}

describe(EventsTable, () => {
  it("applies its class name", () => {
    render(
      <EventsTable
        className="events-table"
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("events-table").className).toBe("events-table");
  });

  it("draws a row of the kind each is", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(getBodyRows()).toHaveLength(2);
    expect(screen.getAllByTestId("event-database")).toHaveLength(
      COLUMNS.length,
    );
    expect(screen.getAllByTestId("table-more-row")).toHaveLength(1);
  });

  it("heads each column in order, and sizes it by its kind", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(
      screen.getAllByRole("columnheader").map((head) => head.textContent),
    ).toStrictEqual(["Name", "Start"]);

    for (const widths of screen.getAllByTestId("column-widths")) {
      expect(
        [...widths.querySelectorAll("th")].map((cell) => cell.style.width),
      ).toStrictEqual(["20rem", "13rem"]);
    }
  });

  it("says how a column is sorted", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={[]}
        sort={[{ field: "start", order: "DESCENDING" }]}
        timeZone="UTC"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Sorted descending" }),
    ).toBeDefined();
  });

  it("draws a cell for each column, indenting only the first beneath its groups", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={ROWS.slice(0, 1).map((row) => ({ ...row, depth: 1 }))}
        timeZone="UTC"
      />,
    );

    const cells = screen.getAllByRole("cell");

    expect(cells.map((cell) => cell.textContent)).toStrictEqual([
      "Mars Conjunct Venus",
      "Mar 4, 2026, 10:00 AM",
    ]);
    expect(getBodyRows()[0]?.style.getPropertyValue("--query-indent")).toBe(
      "1.75rem",
    );
    expect(cells[0]?.className).toContain("ps-(--query-indent)");
    expect(cells[1]?.className).not.toContain("--query-indent");
  });

  it("pins a group, indented by its depth, but no other row", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={[GROUP, ...ROWS]}
        timeZone="UTC"
      />,
    );
    const [group, ...others] = getBodyRows();

    expect(group?.dataset["depth"]).toBe(String(GROUP.depth));
    expect(group?.style.getPropertyValue("--query-indent")).toBe("3rem");
    expect(others.map((row) => row.dataset["depth"])).toStrictEqual([
      undefined,
      undefined,
    ]);
  });

  it("spans every column with the row that loads more, indented by its depth", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(
      screen
        .getByTestId("table-more-row")
        .closest("td")
        ?.getAttribute("colspan"),
    ).toBe(String(COLUMNS.length));
    expect(getBodyRows()[1]?.style.getPropertyValue("--query-indent")).toBe(
      "1.75rem",
    );
  });

  it("hands a press of more on to its handler", () => {
    const more = vi.fn<(listId: string, shown: number) => void>();

    render(
      <EventsTable
        columns={COLUMNS}
        more={more}
        rows={ROWS}
        timeZone="UTC"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /load 7 more/u }));

    expect(more).toHaveBeenCalledWith("group-id", 25);
  });

  it("draws a placeholder row spanning every column, announced as loading", () => {
    render(
      <EventsTable
        columns={COLUMNS}
        rows={[
          {
            contents: "groups",
            depth: 1,
            id: "group-id|placeholder",
            kind: "placeholder",
          },
        ]}
        timeZone="UTC"
      />,
    );

    const status = screen.getByRole("status", { name: "Loading" });

    expect(status.closest("td")?.getAttribute("colspan")).toBe(
      String(COLUMNS.length),
    );
    expect(status.querySelectorAll("[data-slot=skeleton]")).toHaveLength(1);
  });
});
