import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Chip } from "./chip";
import { getGroupChipProperties } from "./chip.utilities";

const GROUP = { id: "id-Aspect", key: "id-Aspect", label: "Aspect" };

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

  describe(getGroupChipProperties, () => {
    it("draws a group's name and count as a chip, a button with a handler", () => {
      const onToggle = vi.fn<() => void>();

      render(
        <Chip
          {...getGroupChipProperties(GROUP, {
            color: "#f43f5e",
            count: 3,
            expanded: false,
            onToggle,
          })}
        />,
      );

      fireEvent.click(screen.getByRole("button", { name: "Aspect, 3 events" }));

      expect(onToggle).toHaveBeenCalledTimes(1);
      expect(
        screen.getByTestId("calendar-group-chip").getAttribute("title"),
      ).toBe("Aspect: 3");
    });

    it("tints its pill as an event's name is, and leaves a bare chip to its event's box", () => {
      render(
        <>
          <Chip
            {...getGroupChipProperties(GROUP, { color: "#f43f5e", count: 1 })}
          />
          <Chip
            {...getGroupChipProperties(GROUP, {
              bare: true,
              color: "#f43f5e",
              count: 2,
            })}
          />
        </>,
      );

      const [pill, bare] = screen.getAllByTestId("calendar-group-chip");

      expect(pill?.getAttribute("style")).toContain("color-mix");
      expect(bare?.getAttribute("style")).toBeNull();
    });

    it("hides its icon in a container too narrow for icon and count", () => {
      render(<Chip {...getGroupChipProperties(GROUP, { count: 3 })} />);

      expect(
        screen.getByTestId("calendar-group-chip").querySelector(".contents")
          ?.className,
      ).toContain("@max-[3.5rem]:hidden");
    });

    it("draws only the icon and count when dense, and no icon for events with no group", () => {
      render(
        <Chip
          {...getGroupChipProperties(
            { id: "none", key: null, label: "Other" },
            { count: 2, dense: true, expanded: true, onToggle: () => {} },
          )}
        />,
      );

      expect(screen.queryByText("Other")).toBeNull();
      expect(screen.getByTestId("chip-count").textContent).toBe("2");
    });
  });
});
