import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NumberFields } from "./number-fields";

describe(NumberFields, () => {
  it("applies its class name", () => {
    render(
      <NumberFields
        attributes={[]}
        className="number-fields"
        fields={[]}
        order={[]}
      />,
    );

    expect(screen.getByTestId("number-fields").className).toBe("number-fields");
  });

  it("lists each field by its name, in the selection's order", () => {
    render(
      <NumberFields
        attributes={[{ name: "Digit sum", slug: "digit-sum" }]}
        fields={[
          { slug: "divisor-count", value: 2 },
          { slug: "digit-sum", value: 7 },
        ]}
        order={["digit-sum", "divisor-count"]}
      />,
    );

    expect(screen.getByTestId("number-fields").textContent).toBe(
      "Digit sum: 7divisor-count: 2",
    );
  });
});
