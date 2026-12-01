import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BranchSplitButton } from "./branch-split-button";

describe(BranchSplitButton, () => {
  it("applies its class name", () => {
    render(
      <BranchSplitButton
        className="branch-split-button"
        level="none"
        name="Lunar"
        onToggle={() => {}}
        total={12}
      />,
    );

    expect(screen.getByTestId("branch-split-button").className).toBe(
      "branch-split-button",
    );
  });

  it("draws the network icon", () => {
    render(
      <BranchSplitButton
        level="none"
        name="Lunar"
        onToggle={() => {}}
        total={12}
      />,
    );

    expect(
      screen.getByRole("button").querySelector("svg.lucide-network"),
    ).not.toBeNull();
  });

  it("offers to select all beneath the parent, and presses to deselect it", () => {
    const { rerender } = render(
      <BranchSplitButton
        level="none"
        name="Lunar"
        onToggle={() => {}}
        total={12}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Select all 12 beneath Lunar",
    });

    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.dataset["state"]).toBe("none");
    expect(button.getAttribute("title")).toBe("Select all 12 beneath Lunar");

    rerender(
      <BranchSplitButton
        level="all"
        name="Lunar"
        onToggle={() => {}}
        total={12}
      />,
    );

    const all = screen.getByRole("button", {
      name: "Deselect all 12 beneath Lunar",
    });

    expect(all.getAttribute("aria-pressed")).toBe("true");
    expect(all.dataset["state"]).toBe("all");
    expect(all.className).toContain("bg-primary");
  });

  it("shows some beneath as mixed and half filled, and still offers to select all", () => {
    render(
      <BranchSplitButton
        level="some"
        name="Lunar"
        onToggle={() => {}}
        total={12}
      />,
    );

    const button = screen.getByRole("button", {
      name: "Select all 12 beneath Lunar",
    });

    expect(button.getAttribute("aria-pressed")).toBe("mixed");
    expect(button.dataset["state"]).toBe("some");
    expect(button.className).toContain("linear-gradient");
    expect(button.className).not.toContain("bg-primary text-primary");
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
          level="none"
          name="Lunar"
          onToggle={onToggle}
          total={12}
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
        level="none"
        name="Lunar"
        onToggle={onToggle}
        total={12}
        disabled
      />,
    );
    fireEvent.click(screen.getByRole("button"));

    expect(onToggle).not.toHaveBeenCalled();
  });
});
