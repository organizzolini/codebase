import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TotalsShareBar } from "./totals-share-bar";

describe(TotalsShareBar, () => {
  it("applies its class name", () => {
    render(
      <TotalsShareBar
        className="totals-share-bar"
        color="red"
        share={40}
      />,
    );

    expect(screen.getByTestId("totals-share").className).toContain(
      "totals-share-bar",
    );
  });

  it("fills to the share, in the color", () => {
    render(
      <TotalsShareBar
        color="red"
        share={40}
      />,
    );

    const fill = screen.getByTestId("totals-share").firstElementChild;

    expect(fill?.getAttribute("style")).toContain("width: 40%");
    expect(fill?.getAttribute("style")).toContain("red");
  });

  it("draws nothing without a share", () => {
    render(
      <TotalsShareBar
        color="red"
        share={null}
      />,
    );

    expect(screen.queryByTestId("totals-share")).toBeNull();
  });
});
