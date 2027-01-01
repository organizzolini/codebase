import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PinnedTable } from "./pinned-table";

import type { ReactNode } from "react";

const COLUMNS = [
  { name: "Item", slug: "item", width: 20 },
  { name: "Weight", slug: "weight", width: 4 },
];

function draw(className?: string): ReactNode {
  return (
    <PinnedTable
      className={className}
      columns={COLUMNS}
      heads={<th>Item</th>}
    >
      <tr>
        <td>row</td>
      </tr>
    </PinnedTable>
  );
}

describe(PinnedTable, () => {
  it("applies its class name", () => {
    render(draw("pinned-table"));

    expect(screen.getByTestId("results-table").className).toBe("pinned-table");
  });

  it("keeps the header out of the rows' box, both of the same widths", () => {
    render(draw());
    const heads = screen.getByTestId("results-table-heads");
    const body = screen.getByTestId("results-table-body");

    expect(heads.contains(screen.getByRole("columnheader"))).toBe(true);
    expect(body.contains(screen.getByRole("cell"))).toBe(true);
    expect(heads.className).toContain("overflow-hidden");

    for (const box of [heads, body]) {
      expect(box.querySelector("table")?.style.width).toBe("max(100%, 24rem)");
      expect(box.querySelectorAll("th[style]")).toHaveLength(2);
    }
  });

  it("moves the header sideways with the rows", () => {
    render(draw());
    const body = screen.getByTestId("results-table-body");

    body.scrollLeft = 24;
    fireEvent.scroll(body);

    expect(screen.getByTestId("results-table-heads").scrollLeft).toBe(24);
  });
});
