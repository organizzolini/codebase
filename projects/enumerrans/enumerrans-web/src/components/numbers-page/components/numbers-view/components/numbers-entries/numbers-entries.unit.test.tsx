import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../../../testing/router-wrapper";

import { NumbersEntries } from "./numbers-entries";

describe(NumbersEntries, () => {
  it("applies its class name", () => {
    render(
      <NumbersEntries
        className="numbers-entries"
        fields={[]}
        layout="list"
        path={[]}
        rows={[]}
        tags={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("numbers-entries").className).toBe(
      "numbers-entries",
    );
  });

  it("draws a card for each number with its fields and tags", () => {
    render(
      <NumbersEntries
        fields={[{ name: "Digit sum", slug: "digit-sum" }]}
        layout="list"
        path={[]}
        rows={[
          {
            fields: [
              { slug: "digit-sum", value: 5 },
              { slug: "other", value: null },
            ],
            tags: ["prime", "other-tag"],
            value: 5,
          },
        ]}
        tags={[{ name: "Prime", slug: "prime" }]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByText("Digit sum:")).toBeDefined();
    expect(screen.getByText("other:")).toBeDefined();
    expect(screen.getByText("—")).toBeDefined();
    expect(screen.getByText("Prime")).toBeDefined();
    expect(screen.getByText("other-tag")).toBeDefined();
    expect(screen.getByTestId("number-link").textContent).toBe("5");
  });

  it("lists a card's attributes in the selection's order", () => {
    render(
      <NumbersEntries
        fields={[]}
        layout="list"
        path={[]}
        rows={[
          {
            fields: [
              { slug: "digit-sum", value: 5 },
              { slug: "divisor-count", value: 2 },
            ],
            tags: [],
            value: 5,
          },
        ]}
        selecting={{ fields: ["divisor-count", "digit-sum"], tags: [] }}
        tags={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByRole("listitem").textContent).toBe(
      "5divisor-count: 2digit-sum: 5",
    );
  });

  it("draws a row for each number in a grouped table, after the carets' column", () => {
    render(
      <table>
        <tbody>
          <NumbersEntries
            fields={[]}
            layout="table"
            path={["parity/odd"]}
            rows={[{ fields: [], tags: ["prime"], value: 5 }]}
            selecting={{ fields: ["digit-sum"], tags: ["prime"] }}
            tags={[{ name: "Prime", slug: "prime" }]}
          />
        </tbody>
      </table>,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByRole("rowheader").style.paddingInlineStart).toBe("2rem");
    expect(
      screen.getAllByRole("cell").map((cell) => cell.textContent),
    ).toStrictEqual(["", "—", "Prime"]);
  });
});
