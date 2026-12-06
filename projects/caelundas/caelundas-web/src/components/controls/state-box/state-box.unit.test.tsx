import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StateBox } from "./state-box";

describe(StateBox, () => {
  it("applies its class name", () => {
    render(
      <StateBox
        className="state-box"
        state="unchecked"
      />,
    );

    expect(screen.getByTestId("state-box").className).toBe("state-box");
  });

  it("draws a tick when checked, a dash when indeterminate, nothing when unchecked", () => {
    const { container, rerender } = render(<StateBox state="checked" />);

    expect(container.querySelector("svg.lucide-check")).not.toBeNull();

    rerender(<StateBox state="indeterminate" />);

    expect(container.querySelector("svg.lucide-minus")).not.toBeNull();

    rerender(<StateBox state="unchecked" />);

    expect(container.querySelector("svg")).toBeNull();
  });

  it("fills a ticked or dashed box and leaves an empty one clear", () => {
    const { rerender } = render(<StateBox state="checked" />);

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "bg-primary",
    );

    rerender(<StateBox state="indeterminate" />);

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "bg-primary",
    );

    rerender(<StateBox state="unchecked" />);

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "bg-transparent",
    );
  });

  it("is round as a radio", () => {
    render(
      <StateBox
        state="checked"
        radio
      />,
    );

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "rounded-full",
    );
  });
});
