import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { createElement, Fragment } from "react";
import { describe, expect, it, vi } from "vitest";

import { Chip } from "../../../components/controls/chip/chip";

import { useChip } from "./use-chip";

const GROUP = { id: "id-Aspect", key: "id-Aspect", label: "Aspect" };

describe(useChip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useChip());

    expect(result.current).toStrictEqual({
      getGroupChipProperties: expect.any(Function),
      getTagChipProperties: expect.any(Function),
    });
  });

  const { getGroupChipProperties } = renderHook(() => useChip()).result.current;

  it("draws a group's name and count as a chip, a button with a handler", () => {
    const onToggle = vi.fn<() => void>();

    render(
      createElement(
        Chip,
        getGroupChipProperties(GROUP, {
          color: "#f43f5e",
          count: 3,
          expanded: false,
          onToggle,
        }),
      ),
    );

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 3 events" }));

    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(
      screen.getByTestId("calendar-group-chip").getAttribute("title"),
    ).toBe("Aspect: 3");
  });

  it("tints its pill as an event's name is, and leaves a bare chip to its event's box", () => {
    render(
      createElement(
        Fragment,
        undefined,
        createElement(
          Chip,
          getGroupChipProperties(GROUP, { color: "#f43f5e", count: 1 }),
        ),
        createElement(
          Chip,
          getGroupChipProperties(GROUP, {
            bare: true,
            color: "#f43f5e",
            count: 2,
          }),
        ),
      ),
    );

    const [pill, bare] = screen.getAllByTestId("calendar-group-chip");

    expect(pill?.getAttribute("style")).toContain("color-mix");
    expect(bare?.getAttribute("style")).toBeNull();
  });

  it("hides its icon in a container too narrow for icon and count", () => {
    render(createElement(Chip, getGroupChipProperties(GROUP, { count: 3 })));

    expect(
      screen.getByTestId("calendar-group-chip").querySelector(".contents")
        ?.className,
    ).toContain("@max-[3.5rem]:hidden");
  });

  it("draws only the icon and count when dense, and no icon for events with no group", () => {
    render(
      createElement(
        Chip,
        getGroupChipProperties(
          { id: "none", key: null, label: "Other" },
          { count: 2, dense: true, expanded: true, onToggle: () => {} },
        ),
      ),
    );

    expect(screen.queryByText("Other")).toBeNull();
    expect(screen.getByTestId("chip-count").textContent).toBe("2");
  });
});
