import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TableBodyRows } from "./table-body-rows";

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
    record: {
      color: null,
      durationMinutes: 0,
      end: AT,
      id: "event-id",
      name: "Mars Conjunct Venus",
      note: "",
      start: AT,
      tags: [],
      timezone: "UTC",
    },
  },
  {
    depth: 0,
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
    path: ["Aspect"],
  },
};

describe(TableBodyRows, () => {
  it("applies its class name", () => {
    render(
      <TableBodyRows
        className="table-body-rows"
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("table-body-rows").className).toBe(
      "table-body-rows",
    );
  });

  it("draws a row of the kind each is", () => {
    render(
      <TableBodyRows
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getAllByTestId("event-database")).toHaveLength(
      COLUMNS.length,
    );
    expect(screen.getAllByTestId("table-more-row")).toHaveLength(1);
  });

  it("sizes the table to its columns and a hidden row to each", () => {
    render(
      <TableBodyRows
        columns={COLUMNS}
        rows={ROWS}
        timeZone="UTC"
      />,
    );

    const sizer = screen.getByTestId("table-sizer");

    expect(screen.getByRole("table").style.width).toMatch(
      /^max\(100%, \d+rem\)$/u,
    );
    expect(sizer.getAttribute("aria-hidden")).toBe("true");
    expect(sizer.querySelectorAll("th")).toHaveLength(COLUMNS.length);
  });

  it("draws a cell for each column, indenting only the first beneath its groups", () => {
    render(
      <TableBodyRows
        columns={COLUMNS}
        rows={ROWS.slice(0, 1).map((row) => ({ ...row, depth: 1 }))}
        timeZone="UTC"
      />,
    );

    const cells = within(screen.getByRole("row")).getAllByRole("cell");

    expect(cells.map((cell) => cell.textContent)).toStrictEqual([
      "Mars Conjunct Venus",
      "Mar 4, 2026, 10:00 AM",
    ]);
    expect(cells[0]?.style.paddingLeft).toBe("1.75rem");
    expect(cells[1]?.style.paddingLeft).toBe("");
  });

  it("sticks a group beneath the headers it is nested in, frosted rather than opaque", () => {
    render(
      <TableBodyRows
        columns={COLUMNS}
        rows={[GROUP]}
        timeZone="UTC"
      />,
    );

    const row = screen.getByRole("row");

    expect(row.className).toContain("sticky");
    expect(row.className).toContain("hover:bg-transparent");
    expect(row.className).toContain("has-aria-expanded:bg-transparent");
    expect(row.className).not.toMatch(/(^| )bg-(muted|background)( |$)/u);
    expect(row.style.height).toBe("2.25rem");
    expect(row.style.top).toBe("4.5rem");
    expect(row.dataset["depth"]).toBe(String(GROUP.depth));
    expect(within(row).getAllByRole("cell")[0]?.className).not.toMatch(
      /backdrop|bg-/u,
    );
  });

  it("spans every column with the row that loads more", () => {
    render(
      <TableBodyRows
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
  });

  it("hands a press of more on to its handler", () => {
    const more = vi.fn<(listId: string, shown: number) => void>();

    render(
      <TableBodyRows
        columns={COLUMNS}
        more={more}
        rows={ROWS}
        timeZone="UTC"
      />,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(more).toHaveBeenCalledWith("group-id", 25);
  });

  it("draws a placeholder row spanning every column, announced as loading", () => {
    render(
      <TableBodyRows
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
