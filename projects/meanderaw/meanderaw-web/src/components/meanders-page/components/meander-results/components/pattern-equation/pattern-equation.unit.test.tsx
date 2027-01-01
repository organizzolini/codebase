import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

import { CATALOG } from "../../../../../../../testing/meanderaw-attributes";
import { serveMeandersPageApi } from "../../../../../../../testing/meanders-page-api";
import { RouterWrapper } from "../../../../../../../testing/router-wrapper";

import { PatternEquation } from "./pattern-equation";

/** Draws Arcade's equation. */
function renderEquation(): void {
  render(
    <PatternEquation
      attribute="arcade"
      attributes={CATALOG.attributes}
    />,
    { wrapper: RouterWrapper },
  );
}

describe(PatternEquation, () => {
  it("applies its class name", async () => {
    serveMeandersPageApi();
    render(
      <PatternEquation
        attribute="arcade"
        attributes={CATALOG.attributes}
        className="pattern-equation"
      />,
      { wrapper: RouterWrapper },
    );

    expect(screen.getByTestId("pattern-equation").className).toBe(
      "pattern-equation",
    );

    await settleGraphqlMockServer();
  });

  it("lists the conditions, a term for each attribute with a note", async () => {
    const api = serveMeandersPageApi();
    renderEquation();

    const conditions = await screen.findAllByRole("listitem");

    expect(conditions.map(({ textContent }) => textContent)).toStrictEqual([
      "Dot Count = 0",
      "Columns ≥ 2",
    ]);
    expect(
      screen.getAllByRole("button").map(({ textContent }) => textContent),
    ).toStrictEqual(["Dot Count"]);
    expect(api.equations).toStrictEqual(["arcade"]);
  });

  it("says an attribute without an equation is measured", async () => {
    serveMeandersPageApi().equation = null;
    renderEquation();

    await expect(
      screen.findByText("Measured on the drawing itself."),
    ).resolves.toBeDefined();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("says so when it cannot be read", async () => {
    serveMeandersPageApi().failure = "Unknown field equation.";
    renderEquation();

    await expect(screen.findByRole("alert")).resolves.toHaveProperty(
      "textContent",
      "The equation could not be read.",
    );
  });
});
