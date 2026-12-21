import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../../../testing/router-wrapper";

import { NumbersTable } from "./numbers-table";

describe(NumbersTable, () => {
  const rows = [
    {
      fields: [{ slug: "digit-sum", value: 5 }],
      tags: ["prime"],
      value: 5,
    },
  ];

  it("applies its class name", () => {
    render(
      <NumbersTable
        className="numbers-table"
        fields={[]}
        rows={[]}
        selected={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("numbers-table").className).toBe("numbers-table");
  });

  it("makes a column of each field selected, in order", () => {
    render(
      <NumbersTable
        fields={[{ name: "Digit sum", slug: "digit-sum" }]}
        rows={rows}
        selected={["missing", "digit-sum"]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "missing", "Digit sum", "Tags"]);
    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["5", "—", "5", "prime"]);
  });

  it("makes a column of each field that came when none is selected", () => {
    render(
      <NumbersTable
        fields={[]}
        rows={rows}
        selected={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(
      screen.getAllByRole("columnheader").map((header) => header.textContent),
    ).toStrictEqual(["Number", "digit-sum", "Tags"]);
  });

  it("has only the number and tag columns for no rows", () => {
    render(
      <NumbersTable
        fields={[]}
        rows={[]}
        selected={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getAllByRole("columnheader")).toHaveLength(2);
  });
});
