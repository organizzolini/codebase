import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { COLUMNS } from "../../query-results.fixtures";

import { ResultsTable } from "./results-table";

describe(ResultsTable, () => {
  it("applies its class name", () => {
    render(
      <ResultsTable
        className="results-table"
        columns={[]}
      />,
    );

    expect(screen.getByTestId("results-table").className).toBe("results-table");
  });

  it("clips its header to the box's corners, and lines it off", () => {
    render(<ResultsTable columns={[]} />);

    expect(screen.getByRole("table").closest(".border")?.className).toContain(
      "overflow-hidden",
    );
    expect(screen.getAllByRole("rowgroup")[0]?.className).toContain(
      "[&_th]:shadow-[inset_0_-1px_0_hsl(var(--border))]",
    );
  });

  it("heads each column, in order, over its rows", () => {
    render(
      <ResultsTable columns={COLUMNS}>
        <tr>
          <td>row</td>
        </tr>
      </ResultsTable>,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Item", "Weight"]);
    expect(screen.getByRole("cell").textContent).toBe("row");
  });

  it("starts with a column for the carets of a grouped table", () => {
    render(
      <ResultsTable
        columns={COLUMNS}
        isGrouped
      />,
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Open", "Item", "Weight"]);
  });
});
