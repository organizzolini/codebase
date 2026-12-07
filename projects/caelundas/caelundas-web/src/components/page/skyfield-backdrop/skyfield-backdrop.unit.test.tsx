import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SkyfieldBackdrop } from "./skyfield-backdrop";

describe(SkyfieldBackdrop, () => {
  it("applies its class name", () => {
    render(<SkyfieldBackdrop className="skyfield-backdrop" />);

    expect(screen.getByTestId("skyfield-backdrop").className).toBe(
      "skyfield-backdrop",
    );
  });

  it("draws the sky it is given, out of reach of assistive technology", () => {
    render(<SkyfieldBackdrop sky='<svg role="img"><circle r="1"/></svg>' />);

    const backdrop = screen.getByTestId("skyfield-backdrop");

    expect(backdrop.getAttribute("aria-hidden")).toBe("true");
    expect(backdrop.querySelector("circle")).not.toBeNull();
  });

  it("is drawn at the opacity it is given, and opaque without one", () => {
    const { rerender } = render(<SkyfieldBackdrop opacity={0.4} />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("0.4");

    rerender(<SkyfieldBackdrop />);

    expect(screen.getByTestId("skyfield-backdrop").style.opacity).toBe("");
  });

  it("draws nothing without a sky", () => {
    render(<SkyfieldBackdrop />);

    expect(
      screen.getByTestId("skyfield-backdrop").querySelector("svg"),
    ).toBeNull();
  });
});
