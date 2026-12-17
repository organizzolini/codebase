import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PillInlineButton } from "./pill-inline-button";

describe(PillInlineButton, () => {
  it("applies its class name", () => {
    render(
      <PillInlineButton
        className="pill-inline-button"
        onPress={() => {}}
      />,
    );

    expect(screen.getByTestId("pill-inline-button").className).toBe(
      "pill-inline-button",
    );
  });

  it("presses by click, Enter and Space, and by no other key, unseen by what is around it", () => {
    const onPress = vi.fn<() => void>();
    const onOuterClick = vi.fn<() => void>();

    render(
      <div
        onClick={onOuterClick}
        role="presentation"
      >
        <PillInlineButton
          ariaLabel="Type, 3"
          expanded={false}
          onPress={onPress}
        >
          Type
        </PillInlineButton>
      </div>,
    );

    const button = screen.getByRole("button", { name: "Type, 3" });

    expect(button.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(button);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.keyDown(button, { key: " " });
    fireEvent.keyDown(button, { key: "Tab" });

    expect(onPress).toHaveBeenCalledTimes(3);
    expect(onOuterClick).not.toHaveBeenCalled();
  });
});
