import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryOptionExpandButton } from "./query-option-expand-button";

describe(QueryOptionExpandButton, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionExpandButton
        className="query-option-expand-button"
        isExpanded={false}
        name="Sign"
        onToggle={vi.fn<() => void>()}
        isBranch
      />,
    );

    expect(
      screen.getByTestId("query-option-expand-button").className,
    ).toContain("query-option-expand-button");
  });

  it("offers to expand a closed branch and opens it when pressed", () => {
    const onToggle = vi.fn<() => void>();

    render(
      <QueryOptionExpandButton
        isExpanded={false}
        name="Sign"
        onToggle={onToggle}
        isBranch
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Expand Sign" }));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("offers to collapse an open branch", () => {
    render(
      <QueryOptionExpandButton
        name="Sign"
        onToggle={vi.fn<() => void>()}
        isBranch
        isExpanded
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Collapse Sign" })
        .getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("keeps the caret's own look when open, without the ghost button's filled background", () => {
    render(
      <QueryOptionExpandButton
        name="Sign"
        onToggle={vi.fn<() => void>()}
        isBranch
        isExpanded
      />,
    );

    const { className } = screen.getByRole("button", { name: "Collapse Sign" });

    expect(className).toContain("aria-expanded:bg-transparent");
    expect(className).toContain("aria-expanded:text-muted-foreground");
    expect(className).not.toContain("aria-expanded:bg-muted");
  });

  it("draws only a spacer for a leaf", () => {
    render(
      <QueryOptionExpandButton
        isBranch={false}
        isExpanded={false}
        name="Aries"
        onToggle={vi.fn<() => void>()}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByTestId("query-option-expand-button")).toBeDefined();
  });
});
