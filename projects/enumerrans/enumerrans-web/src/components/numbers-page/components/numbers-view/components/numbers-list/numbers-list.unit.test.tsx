import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../../../testing/router-wrapper";

import { NumbersList } from "./numbers-list";

describe(NumbersList, () => {
  it("applies its class name", () => {
    render(
      <NumbersList
        className="numbers-list"
        fields={[]}
        layout="list"
        path={[]}
        rows={[]}
        tags={[]}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("numbers-list").className).toBe("numbers-list");
  });

  it("draws a card for each number with its fields and tags", () => {
    render(
      <NumbersList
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

  it("draws a row for each number in a table, a cell per selected field", () => {
    render(
      <table>
        <tbody>
          <NumbersList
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
    ).toStrictEqual(["—", "Prime"]);
  });
});
