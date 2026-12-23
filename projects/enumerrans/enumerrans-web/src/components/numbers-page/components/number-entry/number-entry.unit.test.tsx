import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { NumberEntry } from "./number-entry";

import type { ReactNode } from "react";

const ATTRIBUTES = [
  { name: "Digit sum", slug: "digit-sum" },
  { name: "Prime", slug: "prime" },
];

const ROW = {
  fields: [
    { slug: "digit-sum", value: 7 },
    { slug: "abundancy", value: 1.142_857_142 },
  ],
  tags: ["prime"],
  value: 7,
};

/** Cells need a table row, and their link a router. */
function RowWrapper(properties: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <RouterWrapper>
      <table>
        <tbody>
          <tr>{properties.children}</tr>
        </tbody>
      </table>
    </RouterWrapper>
  );
}

describe(NumberEntry, () => {
  it("applies its class name", async () => {
    render(
      <NumberEntry
        attributes={ATTRIBUTES}
        className="number-entry"
        columns={{ fields: [], tags: [] }}
        layout="list"
        row={ROW}
      />,
      { wrapper: RouterWrapper },
    );

    await screen.findByTestId("number-entry");

    expect(screen.getByTestId("number-entry").className).toBe("number-entry");
  });

  it("lists a card's fields in the selection's order, then its tags", async () => {
    render(
      <NumberEntry
        attributes={ATTRIBUTES}
        columns={{ fields: ["abundancy", "digit-sum"], tags: ["prime"] }}
        layout="list"
        row={ROW}
      />,
      { wrapper: RouterWrapper },
    );

    const card = await screen.findByTestId("number-entry");

    expect(
      [...card.querySelectorAll("p")].map((line) => line.textContent),
    ).toStrictEqual(["abundancy: 1.1429", "Digit sum: 7", "Prime"]);
  });

  it("draws a row header, a cell for each field, and one of tags", async () => {
    render(
      <NumberEntry
        attributes={ATTRIBUTES}
        columns={{
          fields: ["abundancy", "digit-sum", "divisor-count"],
          tags: ["prime"],
        }}
        layout="table"
        row={ROW}
      />,
      { wrapper: RowWrapper },
    );

    await expect(
      screen.findByRole("rowheader", { name: "7" }),
    ).resolves.toBeDefined();
    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["1.1429", "7", "—", "Prime"]);
  });

  it("draws no cell of tags when none are selected", async () => {
    render(
      <NumberEntry
        attributes={ATTRIBUTES}
        columns={{ fields: [], tags: [] }}
        layout="table"
        row={ROW}
      />,
      { wrapper: RowWrapper },
    );

    await screen.findByRole("rowheader", { name: "7" });

    expect(screen.queryAllByRole("cell")).toHaveLength(0);
  });
});
