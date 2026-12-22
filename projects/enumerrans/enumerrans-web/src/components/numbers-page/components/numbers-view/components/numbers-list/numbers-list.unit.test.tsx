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
  });
});
