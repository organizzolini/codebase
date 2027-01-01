import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EquationTerm } from "./equation-term";

describe(EquationTerm, () => {
  it("applies its class name", () => {
    render(
      <EquationTerm
        className="equation-term"
        name="Dot Count"
        note="Points that carry no ink."
      />,
    );

    expect(screen.getByTestId("equation-term").className).toBe("equation-term");
  });

  it("names its attribute, and says its note when focused", async () => {
    render(
      <EquationTerm
        name="Dot Count"
        note="Points that carry no ink."
      />,
    );

    const term = screen.getByRole("button", { name: "Dot Count" });

    expect(term.getAttribute("aria-description")).toBe(
      "Points that carry no ink.",
    );
    expect(screen.queryByText("Points that carry no ink.")).toBeNull();

    act(() => {
      term.focus();
    });

    await expect(
      screen.findByText("Points that carry no ink."),
    ).resolves.toBeDefined();
  });
});
