import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutDatabaseTableSkeleton } from "./layout-database-table-skeleton";
import {
  TABLE_HEADS,
  TABLE_ROWS,
} from "./layout-database-table-skeleton.constants";

describe(LayoutDatabaseTableSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutDatabaseTableSkeleton className="layout-database-table-skeleton" />,
    );

    expect(
      screen.getByTestId("layout-database-table-skeleton").className,
    ).toContain("layout-database-table-skeleton");
  });

  it("keys every pill apart, so React logs no duplicate key", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<LayoutDatabaseTableSkeleton />);

    expect(error).not.toHaveBeenCalled();

    error.mockRestore();
  });

  it("draws a pill for each column head", () => {
    render(<LayoutDatabaseTableSkeleton />);

    expect(screen.getByTestId("skeleton-table-heads").children).toHaveLength(
      TABLE_HEADS.length,
    );
  });

  it("draws group rows with a pill for each count and event rows with a pill for each time", () => {
    render(<LayoutDatabaseTableSkeleton />);

    const groups = screen.getAllByTestId("skeleton-table-group");
    const events = screen.getAllByTestId("skeleton-table-event");

    expect(groups.length + events.length).toBe(TABLE_ROWS.length);
    expect(groups[0]?.children).toHaveLength(4);
    expect(events[0]?.children).toHaveLength(4);
  });

  it("indents each group by its depth", () => {
    render(<LayoutDatabaseTableSkeleton />);

    const pills = screen
      .getAllByTestId("skeleton-table-group")
      .slice(0, 2)
      .map((group) => group.querySelector<HTMLElement>("[data-slot=skeleton]"));

    expect(pills[0]?.style.marginLeft).toBe("0rem");
    expect(pills[1]?.style.marginLeft).toBe("1.25rem");
  });

  it("has no interactive element and fills nothing behind its rows", () => {
    render(<LayoutDatabaseTableSkeleton />);

    const table = screen.getByTestId("layout-database-table-skeleton");

    expect(table.querySelectorAll("button, a, input")).toHaveLength(0);
    expect(table.className).not.toMatch(/\bbg-|blur/);
  });
});
