import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NumbersTable } from "./numbers-table";

describe(NumbersTable, () => {
  it("applies its class name", () => {
    render(
      <NumbersTable
        className="numbers-table"
        fields={[]}
        selecting={{ fields: [], tags: [] }}
      />,
    );

    expect(screen.getByTestId("numbers-table").className).toBe("numbers-table");
  });

  it("clips its header to the box's corners, and lines it off", () => {
    render(
      <NumbersTable
        fields={[]}
        selecting={{ fields: [], tags: [] }}
      />,
    );

    expect(screen.getByRole("table").closest(".border")?.className).toContain(
      "overflow-hidden",
    );
    expect(screen.getAllByRole("rowgroup")[0]?.className).toContain(
      "[&_th]:shadow-[inset_0_-1px_0_hsl(var(--border))]",
    );
  });

  it("heads a column for each field selected, in order, over its rows", () => {
    render(
      <NumbersTable
        fields={[{ name: "Digit sum", slug: "digit-sum" }]}
        selecting={{ fields: ["missing", "digit-sum"], tags: ["prime"] }}
      >
        <tr>
          <td>row</td>
        </tr>
      </NumbersTable>,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "missing", "Digit sum", "Tags"]);
    expect(screen.getByRole("cell").textContent).toBe("row");
  });

  it("starts with a column for the carets of a grouped table", () => {
    render(
      <NumbersTable
        fields={[]}
        selecting={{ fields: [], tags: [] }}
        isGrouped
      />,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Open", "Number"]);
  });
});
