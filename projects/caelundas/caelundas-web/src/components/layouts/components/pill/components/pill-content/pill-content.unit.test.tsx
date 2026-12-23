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

  it("outlines the caret as it outlines the count, rounded to follow the pill's corners from 3px inside them", () => {
    render(
      <PillContent
        count={3}
        dense={false}
        label="Type"
        labelClassName="truncate"
        isButton
      />,
    );
    const caret = screen.getByTestId("pill-caret");
    const count = screen.getByTestId("pill-count");

    for (const box of [caret, count]) {
      expect(box.classList).toContain("rounded-[calc(var(--radius-md)-3px)]");
      expect(box.classList).toContain("border");
      expect(box.classList).toContain("border-foreground/22");
    }
  });

  it("sets the caret and the count as far in from the pill's ends as from its top", () => {
    render(
      <PillContent
        count={3}
        dense={false}
        label="Type"
        labelClassName="truncate"
        isButton
      />,
    );

    // The pill's 6px padding less 4px leaves the 2px gap above and below each box.
    expect(screen.getByTestId("pill-caret").classList).toContain("-ms-1");
    expect(screen.getByTestId("pill-count").classList).toContain("-me-1");
  });

  it("gives up its caret for its icon when narrow, and keeps the caret with no icon", () => {
    const { rerender } = render(
      <PillContent
        dense={false}
        icon={<svg />}
        label="Type"
        labelClassName="truncate"
        isButton
      />,
    );

    expect(screen.getByTestId("pill-caret").classList).toContain(
      "@max-[3.5rem]:hidden",
    );

    rerender(
      <PillContent
        dense={false}
        label="Type"
        labelClassName="truncate"
        isButton
      />,
    );

    expect(screen.getByTestId("pill-caret").classList).not.toContain(
      "@max-[3.5rem]:hidden",
    );
  });
});
