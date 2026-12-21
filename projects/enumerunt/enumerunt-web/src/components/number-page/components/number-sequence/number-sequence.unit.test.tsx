import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RouterWrapper } from "../../../../../testing/router-wrapper";

import { NumberSequence } from "./number-sequence";

describe(NumberSequence, () => {
  it("applies its class name", () => {
    render(
      <NumberSequence
        className="number-sequence"
        sequence={{ ending: "missing", kind: "aliquot", terms: [1] }}
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("number-sequence").className).toBe(
      "number-sequence",
    );
  });
});
