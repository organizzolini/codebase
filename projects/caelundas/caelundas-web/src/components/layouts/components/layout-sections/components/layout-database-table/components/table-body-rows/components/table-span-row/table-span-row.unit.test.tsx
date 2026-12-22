import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SHAPE_CLASS_NAMES } from "../../../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder.constants";

import { TableSpanRow } from "./table-span-row";

describe(TableSpanRow, () => {
  it("applies its class name", () => {
    render(
      <TableSpanRow
        className="table-span-row"
        row={{
          contents: "groups",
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

  it.each([
    ["groups", SHAPE_CLASS_NAMES.row],
    ["events", SHAPE_CLASS_NAMES["event-row"]],
  ] as const)(
    "draws one row placeholder, as tall as its %s' rows, for a group still loading",
    (contents, className) => {
      render(
        <TableSpanRow
          row={{
            contents,
            depth: 1,
            id: "group-id|placeholder",
            kind: "placeholder",
          }}
        />,
      );

      const skeletons = screen
        .getByRole("status", { name: "Loading" })
        .querySelectorAll("[data-slot=skeleton]");

      expect(skeletons).toHaveLength(1);
      expect(skeletons[0]?.className).toContain(className);
    },
  );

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
