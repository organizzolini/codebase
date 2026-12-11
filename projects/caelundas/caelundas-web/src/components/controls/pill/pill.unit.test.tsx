import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Pill } from "./pill";

describe(Pill, () => {
  it("applies its class name", () => {
    render(
      <Pill
        className="pill"
        label="Type"
      />,
    );

    expect(screen.getByTestId("pill").className).toBe("pill");
  });

  it("shows its label and count, and is no button without a handler", () => {
    render(
      <Pill
        count={3}
        label="Type"
      />,
    );

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.getByTestId("pill-count").textContent).toBe("3");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is a button that says whether it is open and presses", () => {
    const onPress = vi.fn<() => void>();

    render(
      <Pill
        ariaLabel="Type, 3"
        expanded={false}
        label="Type"
        onPress={onPress}
      />,
    );

    const button = screen.getByRole("button", { name: "Type, 3" });

    expect(button.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(button);

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("draws a chevron down while open, and none when dense or plain", () => {
    const { container, rerender } = render(
      <Pill
        label="Type"
        onPress={() => {}}
        expanded
      />,
    );

    expect(container.querySelector(".lucide-chevron-down")).not.toBeNull();

    rerender(
      <Pill
        label="Type"
        onPress={() => {}}
        dense
        expanded
      />,
    );

    expect(container.querySelector("svg")).toBeNull();
    expect(screen.queryByText("Type")).toBeNull();
  });

  it("draws its icon and extras", () => {
    render(
      <Pill
        icon={<i data-testid="icon" />}
        label="Type"
      >
        <b>extra</b>
      </Pill>,
    );

    expect(screen.getByTestId("icon")).toBeDefined();
    expect(screen.getByText("extra")).toBeDefined();
  });
});
