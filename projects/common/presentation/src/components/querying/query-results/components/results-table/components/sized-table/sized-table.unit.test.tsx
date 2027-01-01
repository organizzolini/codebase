import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SizedTable } from "./sized-table";

const COLUMNS = [
  { name: "Item", slug: "item", width: 20 },
  { name: "Weight", slug: "weight", width: 4 },
];

describe(SizedTable, () => {
  it("applies its class name", () => {
    render(
      <SizedTable
        className="sized-table"
        columns={[]}
      />,
    );

    expect(screen.getByTestId("sized-table").className).toBe("sized-table");
  });

  it("is as wide as its columns together, or its room if more", () => {
    render(<SizedTable columns={COLUMNS} />);

    expect(screen.getByRole("table").style.width).toBe("max(100%, 24rem)");
  });

  it("sizes each column by a hidden cell, over what it holds", () => {
    render(
      <SizedTable columns={COLUMNS}>
        <tbody>
          <tr>
            <td>row</td>
          </tr>
        </tbody>
      </SizedTable>,
    );
    const widths = screen.getByTestId("column-widths");

    expect(widths.getAttribute("aria-hidden")).toBe("true");
    expect(
      [...widths.querySelectorAll("th")].map((cell) => cell.style.width),
    ).toStrictEqual(["20rem", "4rem"]);
    expect(screen.getAllByRole("row")).toHaveLength(1);
  });
});
