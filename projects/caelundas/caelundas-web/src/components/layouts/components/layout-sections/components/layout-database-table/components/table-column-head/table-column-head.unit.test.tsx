import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TableColumnHead } from "./table-column-head";

import type { TableColumn } from "../../layout-database-table.types";

const NUMBER: TableColumn = {
  icon: "hash",
  id: "number",
  kind: "number",
  label: "#",
};
const NAME: TableColumn = {
  icon: "text",
  id: "name",
  kind: "name",
  label: "Name",
};
const VENUS: TableColumn = {
  id: "attribute",
  kind: "attribute",
  label: "Venus",
  prefix: "venus",
};
const COLUMNS = [NUMBER, NAME, VENUS];

describe(TableColumnHead, () => {
  it("applies its class name", () => {
    render(
      <TableColumnHead
        className="table-column-head"
        column={NAME}
        columns={COLUMNS}
      />,
    );

    expect(screen.getByTestId("table-column-head").className).toBe(
      "table-column-head",
    );
  });

  it("names its column, leading the name with a symbol", () => {
    render(
      <TableColumnHead
        column={NAME}
        columns={COLUMNS}
      />,
    );

    expect(screen.getByTestId("table-column-head").textContent).toBe("Name");
    expect(screen.getByTestId("attribute-lead")).toBeDefined();
  });

  it("prefers a name's glyph to its icon", () => {
    render(
      <TableColumnHead
        column={VENUS}
        columns={COLUMNS}
      />,
    );

    expect(screen.getByTestId("event-glyphs")).toBeDefined();
  });

  it("says how its column is sorted", () => {
    render(
      <TableColumnHead
        column={NAME}
        columns={COLUMNS}
        sort={[{ field: "name", order: "DESCENDING" }]}
      />,
    );

    expect(
      screen.getByRole("img", { name: "Sorted descending" }),
    ).toBeDefined();
  });

  it("moves its column among those picked, not past the one that leads", async () => {
    const onColumnsChange = vi.fn<(columns: readonly string[]) => void>();

    render(
      <TableColumnHead
        column={NAME}
        columns={COLUMNS}
        onColumnsChange={onColumnsChange}
      />,
    );
    fireEvent.contextMenu(screen.getByText("Name"));

    const left = await screen.findByRole("menuitem", { name: "Move left" });

    expect(left.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Move right" }));

    expect(onColumnsChange).toHaveBeenCalledExactlyOnceWith([
      "attribute",
      "name",
    ]);
  });
});
