import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PillContent } from "./pill-content";

describe(PillContent, () => {
  it("applies its class name", () => {
    render(
      <PillContent
        className="pill-content"
        dense={false}
        isButton={false}
        labelClassName="truncate"
      />,
    );

    expect(screen.getByTestId("pill-content").className).toBe("pill-content");
  });

  it("draws its label and count, and a chevron only for a button", () => {
    const { container, rerender } = render(
      <PillContent
        count={3}
        dense={false}
        isButton={false}
        label="Type"
        labelClassName="truncate"
      />,
    );

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.getByTestId("pill-count").textContent).toBe("3");
    expect(container.querySelector("svg")).toBeNull();

    rerender(
      <PillContent
        dense={false}
        label="Type"
        labelClassName="truncate"
        isButton
      />,
    );

    expect(container.querySelector("svg")).not.toBeNull();
  });
});
