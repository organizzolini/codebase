import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BranchSplitButton } from "./branch-split-button";

describe(BranchSplitButton, () => {
  it("applies its class name", () => {
    render(
      <BranchSplitButton
        active={false}
        className="branch-split-button"
        name="Lunar"
        onToggle={() => {}}
      />,
    );

    expect(screen.getByTestId("branch-split-button").className).toBe(
      "branch-split-button",
    );
  });

  it("offers to select everything beneath the parent, and presses to deselect it", () => {
    const { rerender } = render(
      <BranchSplitButton
        active={false}
        name="Lunar"
        onToggle={() => {}}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Select everything beneath Lunar",
    });

    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("title")).toBe(
      "Select everything beneath Lunar",
    );

    rerender(
      <BranchSplitButton
        name="Lunar"
        onToggle={() => {}}
        active
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Deselect everything beneath Lunar" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("toggles once on a click without letting the row beneath it see it", () => {
    const onToggle = vi.fn<() => void>();
    const onRow = vi.fn<() => void>();

    render(
      <div
        onClick={onRow}
        role="presentation"
      >
        <BranchSplitButton
          active={false}
          name="Lunar"
          onToggle={onToggle}
        />
      </div>,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith();
    expect(onRow).not.toHaveBeenCalled();
  });

  it("does nothing when disabled", () => {
    const onToggle = vi.fn<() => void>();

    render(
      <BranchSplitButton
        active={false}
        name="Lunar"
        onToggle={onToggle}
        disabled
      />,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(onToggle).not.toHaveBeenCalled();
  });
});
