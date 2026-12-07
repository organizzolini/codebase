import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Chip } from "./chip";

describe(Chip, () => {
  it("applies its class name", () => {
    render(
      <Chip
        className="chip"
        label="Type"
      />,
    );

    expect(screen.getByTestId("chip").className).toBe("chip");
  });

  it("shows its label and count, and is no button without a handler", () => {
    render(
      <Chip
        count={3}
        label="Type"
      />,
    );

    expect(screen.getByText("Type")).toBeDefined();
    expect(screen.getByTestId("chip-count").textContent).toBe("3");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is a button that says whether it is open and presses", () => {
    const onPress = vi.fn<() => void>();

    render(
      <Chip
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
      <Chip
        label="Type"
        onPress={() => {}}
        expanded
      />,
    );

    expect(container.querySelector(".lucide-chevron-down")).not.toBeNull();

    rerender(
      <Chip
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
      <Chip
        icon={<i data-testid="icon" />}
        label="Type"
      >
        <b>extra</b>
      </Chip>,
    );

    expect(screen.getByTestId("icon")).toBeDefined();
    expect(screen.getByText("extra")).toBeDefined();
  });
});
