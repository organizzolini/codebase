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

  it("fills only a fully ticked box, and never changes a fill under the pointer", () => {
    const { rerender } = render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="checked"
      />,
    );

    const checked = screen.getByRole("checkbox").className.split(" ");

    expect(checked).toContain("bg-primary");
    expect(checked).toContain("hover:bg-primary");

    rerender(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="mixed"
      />,
    );

    const mixed = screen.getByRole("checkbox").className.split(" ");

    expect(mixed).toContain("bg-transparent");
    expect(mixed).toContain("hover:bg-transparent");
    expect(mixed).toContain("text-primary");
    expect(mixed).not.toContain("bg-primary");

    rerender(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="empty"
      />,
    );

    expect(screen.getByRole("checkbox").className).toContain(
      "hover:bg-transparent",
    );
  });

  it("keeps a disabled partly ticked box outlined and unfilled", () => {
    render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="mixed"
        disabled
      />,
    );

    const { className } = screen.getByRole("checkbox");

    expect(className).toContain("hover:bg-transparent");
    expect(className).toContain("cursor-default");
    expect(className).not.toContain("cursor-pointer");
  });
});
