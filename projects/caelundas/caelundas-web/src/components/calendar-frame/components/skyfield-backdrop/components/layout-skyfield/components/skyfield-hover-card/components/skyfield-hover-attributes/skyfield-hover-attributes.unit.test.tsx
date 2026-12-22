import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkyfieldHoverAttributes } from "./skyfield-hover-attributes";

describe(SkyfieldHoverAttributes, () => {
  it("applies its class name", () => {
    render(
      <SkyfieldHoverAttributes
        attributes={[{ color: "#60a5fa", text: "Domicile" }]}
        className="skyfield-hover-attributes"
      />,
    );

    expect(screen.getByTestId("skyfield-hover-attributes").className).toBe(
      "skyfield-hover-attributes",
    );
  });

  it("shows a filled dot of the color", () => {
    render(
      <SkyfieldHoverAttributes
        attributes={[{ color: "#60a5fa", text: "Domicile" }]}
      />,
    );

    const attribute = screen.getByTestId("skyfield-hover-attributes");

    expect(attribute.textContent).toBe("Domicile");
    expect(attribute.querySelector("circle")?.getAttribute("fill")).toBe(
      "#60a5fa",
    );
  });

  it("shows an outline of the shape", () => {
    render(
      <SkyfieldHoverAttributes
        attributes={[{ points: "0,-10 10,10 -10,10", text: "Conjunction" }]}
      />,
    );

    const polygon = screen
      .getByTestId("skyfield-hover-attributes")
      .querySelector("polygon");

    expect(polygon?.getAttribute("points")).toBe("0,-10 10,10 -10,10");
    expect(polygon?.getAttribute("fill")).toBe("none");
  });
});
