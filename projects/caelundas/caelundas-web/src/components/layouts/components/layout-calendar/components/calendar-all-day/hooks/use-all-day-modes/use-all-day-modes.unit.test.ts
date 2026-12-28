import { act, renderHook } from "@testing-library/react";
import { createElement, use } from "react";
import { describe, expect, it, vi } from "vitest";

import { CalendarGroupsContext } from "../../../../layout-calendar.constants";

import { useAllDayModes } from "./use-all-day-modes";

import type { CalendarGroupsValue } from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../calendar-all-day.types";
import type { UseAllDayModesProperties } from "./use-all-day-modes.types";
import type { ReactNode } from "react";

const PROPERTIES: UseAllDayModesProperties = {
  columns: [
    { day: "2026-12-13", groups: [], place: "a2026-12-13" },
    { day: "2026-12-14", groups: [], place: "a2026-12-14" },
  ],
  mode: "grouped",
  onModeChange: () => {},
  week: { groups: [], place: "w2026-12-13" },
};

/** Draws the rows, whose day row takes each state the link is given. */
function renderModes(): {
  hook: { current: ReturnType<typeof useAllDayModes> };
  link: (mode: AllDayMode) => void;
  onModeChange: UseAllDayModesProperties["onModeChange"];
  setPlaces: CalendarGroupsValue["setPlaces"];
} {
  const setPlaces = vi.fn<CalendarGroupsValue["setPlaces"]>();
  const onModeChange = vi.fn<UseAllDayModesProperties["onModeChange"]>();
  const { rerender, result } = renderHook(
    (mode: AllDayMode) => useAllDayModes({ ...PROPERTIES, mode, onModeChange }),
    {
      initialProps: "grouped",
      wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
        createElement(
          CalendarGroupsContext,
          { value: { ...use(CalendarGroupsContext), setPlaces } },
          children,
        ),
    },
  );

  return { hook: result, link: rerender, onModeChange, setPlaces };
}

describe(useAllDayModes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDayModes(PROPERTIES));

    expect(result.current).toStrictEqual({
      changeDaysMode: expect.any(Function),
      changeWeekMode: expect.any(Function),
      setAll: expect.any(Function),
      weekMode: "grouped",
    });
  });

  it("changes the week's row alone, opening only its place", () => {
    const { hook, onModeChange, setPlaces } = renderModes();

    act(() => {
      hook.current.changeWeekMode("expanded");
    });

    expect(hook.current.weekMode).toBe("expanded");
    expect(onModeChange).not.toHaveBeenCalled();
    expect(setPlaces).toHaveBeenNthCalledWith(1, ["w2026-12-13"], true);
  });

  it("changes the days' row alone, the week's keeping its state once the link follows", () => {
    const { hook, link, onModeChange, setPlaces } = renderModes();

    act(() => {
      hook.current.changeDaysMode("contracted");
    });
    // The link is still the old one for a render.
    link("grouped");
    link("contracted");

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("contracted");
    expect(hook.current.weekMode).toBe("grouped");
    expect(setPlaces).toHaveBeenCalledExactlyOnceWith(
      ["a2026-12-13", "a2026-12-14"],
      false,
    );
  });

  it("takes a state the link is given elsewhere for both rows", () => {
    const { hook, link } = renderModes();

    act(() => {
      hook.current.changeWeekMode("expanded");
    });
    link("contracted");

    expect(hook.current.weekMode).toBe("contracted");
  });

  it("sets both rows at once", () => {
    const { hook, onModeChange, setPlaces } = renderModes();

    act(() => {
      hook.current.setAll("contracted");
    });

    expect(hook.current.weekMode).toBe("contracted");
    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("contracted");
    expect(setPlaces).toHaveBeenCalledTimes(2);
  });

  it("closes the groups opened in a week still to be read", () => {
    const setPlaces = vi.fn<CalendarGroupsValue["setPlaces"]>();
    const { result } = renderHook(
      () =>
        useAllDayModes({
          ...PROPERTIES,
          week: { groups: null, place: "w2026-12-13" },
        }),
      {
        wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
          createElement(
            CalendarGroupsContext,
            { value: { ...use(CalendarGroupsContext), setPlaces } },
            children,
          ),
      },
    );

    act(() => {
      result.current.setAll("contracted");
    });

    expect(setPlaces).toHaveBeenNthCalledWith(1, ["w2026-12-13"], false);
  });
});
