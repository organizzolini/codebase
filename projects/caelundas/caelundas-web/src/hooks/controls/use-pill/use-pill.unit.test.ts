import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { createElement, Fragment } from "react";
import { describe, expect, it, vi } from "vitest";

import { Pill } from "../../../components/controls/pill/pill";

import { usePill } from "./use-pill";

const GROUP = { id: "id-Aspect", key: "id-Aspect", label: "Aspect" };

describe(usePill, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePill());

    expect(result.current).toStrictEqual({
      getGroupPillProperties: expect.any(Function),
      getTagPillProperties: expect.any(Function),
    });
  });

  const { getGroupPillProperties } = renderHook(() => usePill()).result.current;

  it("draws a group's name and count as a pill, a button with a handler", () => {
    const onToggle = vi.fn<() => void>();

    render(
      createElement(
        Pill,
        getGroupPillProperties(GROUP, {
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
      screen.getByTestId("calendar-group-pill").getAttribute("title"),
    ).toBe("Aspect: 3");
  });

  it("tints its pill as an event's name is, and leaves a bare pill to its event's box", () => {
    render(
      createElement(
        Fragment,
        undefined,
        createElement(
          Pill,
          getGroupPillProperties(GROUP, { color: "#f43f5e", count: 1 }),
        ),
        createElement(
          Pill,
          getGroupPillProperties(GROUP, {
            bare: true,
            color: "#f43f5e",
            count: 2,
          }),
        ),
      ),
    );

    const [pill, bare] = screen.getAllByTestId("calendar-group-pill");

    expect(pill?.getAttribute("style")).toContain("color-mix");
    expect(bare?.getAttribute("style")).toBeNull();
  });

  it("hides its icon in a container too narrow for icon and count", () => {
    render(createElement(Pill, getGroupPillProperties(GROUP, { count: 3 })));

    expect(
      screen.getByTestId("calendar-group-pill").querySelector(".contents")
        ?.className,
    ).toContain("@max-[3.5rem]:hidden");
  });

  it("draws only the icon and count when dense, and no icon for events with no group", () => {
    render(
      createElement(
        Pill,
        getGroupPillProperties(
          { id: "none", key: null, label: "Other" },
          { count: 2, dense: true, expanded: true, onToggle: () => {} },
        ),
      ),
    );

    expect(screen.queryByText("Other")).toBeNull();
    expect(screen.getByTestId("pill-count").textContent).toBe("2");
  });
});
