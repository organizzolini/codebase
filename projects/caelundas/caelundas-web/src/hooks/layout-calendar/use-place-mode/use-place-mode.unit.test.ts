import { act, renderHook } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { CalendarGroupsHarness } from "../../../../testing/calendar/calendar-groups";
import { CalendarGroupsContext } from "../../../components/layouts/layout-calendar/layout-calendar.constants";

import { usePlaceMode } from "./use-place-mode";

import type { UsePlaceModeProperties } from "./use-place-mode.types";
import type { ReactNode } from "react";

const PLACES = ["a2026-12-14", "a2026-12-15"];

function renderMode(
  overrides: Partial<UsePlaceModeProperties> = {},
  open: readonly string[] = [],
): {
  current: () => string[];
  mode: () => ReturnType<typeof usePlaceMode>;
  onModeChange: UsePlaceModeProperties["onModeChange"];
} {
  const onModeChange = vi.fn<UsePlaceModeProperties["onModeChange"]>();
  const wrapper = ({ children }: { children: ReactNode }): ReactNode =>
    createElement(CalendarGroupsHarness, { children, groups: [], open });
  const { result } = renderHook(
    () => ({
      expanded: use(CalendarGroupsContext).expanded,
      mode: usePlaceMode({
        mode: "grouped",
        onModeChange,
        places: PLACES,
        ...overrides,
      }),
    }),
    { wrapper },
  );

  return {
    current: () => [...result.current.expanded],
    mode: () => result.current.mode,
    onModeChange,
  };
}

describe(usePlaceMode, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      usePlaceMode({ mode: "grouped", onModeChange: vi.fn(), places: PLACES }),
    );

    expect(result.current).toStrictEqual({
      changeMode: expect.any(Function),
    });
  });

  it("opens every place on the state that shows cards, and reports it", () => {
    const { current, mode, onModeChange } = renderMode();

    act(() => {
      mode().changeMode("expanded");
    });

    expect(current()).toStrictEqual(["a2026-12-14/*", "a2026-12-15/*"]);
    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("closes every place on another state, whatever was opened by hand", () => {
    const { current, mode } = renderMode({}, [
      "a2026-12-14/0:Aries",
      "2026-12-14/0:Aries",
    ]);

    act(() => {
      mode().changeMode("contracted");
    });

    expect(current()).toStrictEqual([
      "2026-12-14/0:Aries",
      "!a2026-12-14/*",
      "!a2026-12-15/*",
    ]);
  });

  it("opens the places it arrives expanded on, but not one with a choice of its own", () => {
    const { current } = renderMode({ mode: "expanded" }, [
      "!a2026-12-14/0:Aries",
    ]);

    expect(current()).toStrictEqual(["!a2026-12-14/0:Aries", "a2026-12-15/*"]);
  });

  it("opens nothing without a place", () => {
    const { current } = renderMode({ mode: "expanded", places: [] });

    expect(current()).toStrictEqual([]);
  });
});
