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

  it("draws a tick or nothing for its state, never a dash", () => {
    const { rerender } = render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="checked"
      />,
    );

    expect(
      screen.getByRole("checkbox").querySelector("svg.lucide-check"),
    ).not.toBeNull();
    expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe(
      "true",
    );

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
    expect(screen.getByRole("checkbox").querySelector("svg")).toBeNull();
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
        state="empty"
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

  it("fills only a ticked box, and never changes a fill under the pointer", () => {
    const { rerender } = render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="checked"
      />,
    );

    const checked = screen.getByTestId("state-box-mark").className.split(" ");

    expect(checked).toContain("bg-primary");
    expect(checked).toContain("hover:bg-primary");

    rerender(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="empty"
      />,
    );

    const empty = screen.getByTestId("state-box-mark").className.split(" ");

    expect(empty).toContain("bg-transparent");
    expect(empty).toContain("hover:bg-transparent");
    expect(empty).not.toContain("bg-primary");
  });

  it("pins a ticked box's tick color so a highlighted row cannot hide it", () => {
    render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="checked"
      />,
    );

    const checked = screen.getByTestId("state-box-mark").className.split(" ");

    expect(checked).toContain("text-primary-foreground!");
    expect(checked).toContain("**:text-primary-foreground!");
  });

  it("keeps a disabled box empty, unfilled and not clickable-looking", () => {
    render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="empty"
        disabled
      />,
    );

    const { className } = screen.getByRole("checkbox");

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "hover:bg-transparent",
    );
    expect(className).toContain("cursor-default");
    expect(className).not.toContain("cursor-pointer");
  });

  it("keeps Enter and Space on the box, and lets other keys through", () => {
    const onRowKey = vi.fn<() => void>();

    render(
      <div
        onKeyDown={onRowKey}
        role="presentation"
      >
        <ParentBox
          name="Lunar"
          onToggle={() => {}}
          state="empty"
        />
      </div>,
    );

    const box = screen.getByRole("checkbox");

    fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.keyDown(box, { key: " " });

    expect(onRowKey).not.toHaveBeenCalled();

    fireEvent.keyDown(box, { key: "ArrowLeft" });

    expect(onRowKey).toHaveBeenCalledTimes(1);
  });

  it("draws a round radio for a list picking one row", () => {
    render(
      <ParentBox
        name="Lunar"
        onToggle={() => {}}
        state="empty"
        radio
      />,
    );

    expect(screen.getByTestId("state-box-mark").className).toContain(
      "rounded-full",
    );
  });
});
