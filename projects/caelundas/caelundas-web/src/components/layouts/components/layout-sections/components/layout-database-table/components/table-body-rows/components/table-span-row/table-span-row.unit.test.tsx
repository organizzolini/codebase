import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TableSpanRow } from "./table-span-row";

describe(TableSpanRow, () => {
  it("applies its class name", () => {
    render(
      <TableSpanRow
        className="table-span-row"
        row={{
          count: 3,
          depth: 1,
          id: "group-id|placeholder",
          kind: "placeholder",
        }}
      />,
    );

    expect(screen.getByTestId("table-span-row").className).toBe(
      "table-span-row",
    );
  });

  it("draws the placeholders of a group still loading", () => {
    render(
      <TableSpanRow
        row={{
          count: 3,
          depth: 1,
          id: "group-id|placeholder",
          kind: "placeholder",
        }}
      />,
    );

    expect(
      screen
        .getByRole("status", { name: "Loading" })
        .querySelectorAll("[data-slot=skeleton]"),
    ).toHaveLength(3);
  });

  it("draws the button that loads more and hands a press to its handler", () => {
    const more = vi.fn<(listId: string, shown: number) => void>();

    render(
      <TableSpanRow
        more={more}
        row={{
          depth: 0,
          groupId: "group-id",
          id: "group-id|more",
          kind: "more",
          next: 7,
          remaining: 7,
          shown: 25,
          total: 32,
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(more).toHaveBeenCalledWith("group-id", 25);
  });
});
