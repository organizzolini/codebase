import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ParentBox } from "./parent-box";

describe(ParentBox, () => {
  it("applies its class name", () => {
    render(
      <ParentBox
        className="parent-box"
        name="Lunar"
        onToggle={() => {}}
        state="empty"
      />,
    );

    expect(screen.getByTestId("parent-box").className).toBe("parent-box");
  });

  it("draws a tick, a dash or nothing for its state", () => {
    const { rerender } = render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="checked"
      />,
    );

    expect(
      screen.getByRole("checkbox").querySelector("[data-slot=parent-box-tick]"),
    ).not.toBeNull();

    rerender(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="mixed"
      />,
    );

    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe(
      "mixed",
    );
    expect(
      screen.getByRole("checkbox").querySelector("[data-slot=parent-box-dash]"),
    ).not.toBeNull();

    rerender(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="empty"
      />,
    );

    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe(
      "false",
    );
    expect(screen.getByRole("checkbox").children).toHaveLength(0);
  });

  it("toggles on a press and keeps it from the row beneath", () => {
    const onToggle = vi.fn<() => void>();
    const onRowClick = vi.fn<() => void>();

    render(
      <ParentBox
        name="Lunar"
        onToggle={onToggle}
        state="empty"
      />,
    );

    document.addEventListener("click", onRowClick);
    fireEvent.click(screen.getByRole("checkbox", { name: "Pick Lunar" }));
    document.removeEventListener("click", onRowClick);

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("is grayed, out of the tab order and ignores a press when disabled", () => {
    const onToggle = vi.fn<() => void>();

    render(
      <ParentBox
        name="Lunar"
        onToggle={onToggle}
        state="mixed"
        disabled
      />,
    );

    const box = screen.getByRole("checkbox");

    expect(box.getAttribute("aria-disabled")).toBe("true");
    expect(box.getAttribute("tabindex")).toBe("-1");
    expect(box.className).toContain("opacity-50");

    fireEvent.click(box);

    expect(onToggle).not.toHaveBeenCalled();
  });
});
