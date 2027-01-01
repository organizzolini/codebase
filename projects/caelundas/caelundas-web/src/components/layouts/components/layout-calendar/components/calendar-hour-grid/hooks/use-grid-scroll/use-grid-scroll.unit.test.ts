import { act, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import {
  HOURS_ATTRIBUTE,
  SIDEWAYS_ATTRIBUTE,
  UPWARD_ATTRIBUTE,
} from "../../calendar-hour-grid.constants";

import { useGridScroll } from "./use-grid-scroll";
import { SETTLE_MILLISECONDS } from "./use-grid-scroll.constants";

import type { GridGeometry } from "../../calendar-hour-grid.types";
import type { UseGridScrollProperties } from "./use-grid-scroll.types";

const DAY_WIDTH = 100;
const WEEK: UseGridScrollProperties["period"] = ["2026-03-08", "2026-03-14"];

/** Three weeks from 1 March, each day as wide as told. */
function createGeometry(dayWidth = DAY_WIDTH): GridGeometry {
  const days = Array.from({ length: 21 }, (_, index) => ({
    id: `2026-03-${String(index + 1).padStart(2, "0")}`,
    start: index * dayWidth,
    width: dayWidth,
  }));

  return { columns: days, days, headings: [], weeks: [], width: 21 * dayWidth };
}

/** A grid of a heading row over the hours, in the document so it scrolls. */
function createGrid(): {
  gutter: HTMLElement;
  heading: HTMLElement;
  hours: HTMLElement;
  root: HTMLDivElement;
} {
  const root = document.createElement("div");
  const heading = document.createElement("div");
  const gutter = document.createElement("div");
  const hours = document.createElement("div");

  heading.setAttribute(SIDEWAYS_ATTRIBUTE, "");
  gutter.setAttribute(UPWARD_ATTRIBUTE, "");

  for (const attribute of [
    HOURS_ATTRIBUTE,
    SIDEWAYS_ATTRIBUTE,
    UPWARD_ATTRIBUTE,
  ]) {
    hours.setAttribute(attribute, "");
  }

  root.append(heading, gutter, hours);
  document.body.append(root);

  return { gutter, heading, hours, root };
}

/** A week measured, with no page yet. */
function createProperties(): UseGridScrollProperties {
  return {
    anchorDay: "2026-03-08",
    geometry: createGeometry(),
    onDayScroll: () => {},
    period: WEEK,
    root: { current: createGrid().root },
    width: 700,
  };
}

/** Scrolls a row sideways, and waits until it is still. */
function scrollTo(row: HTMLElement, left: number): void {
  row.scrollLeft = left;
  fireEvent.scroll(row);
  act(() => {
    vi.advanceTimersByTime(SETTLE_MILLISECONDS);
  });
}

function setup(change: Partial<UseGridScrollProperties> = {}): ReturnType<
  typeof createGrid
> & {
  onDayScroll: ReturnType<typeof vi.fn<(day: string) => void>>;
  rerender: (next: Partial<UseGridScrollProperties>) => void;
  result: { current: ReturnType<typeof useGridScroll> };
} {
  const grid = createGrid();
  const onDayScroll = vi.fn<(day: string) => void>();
  const initialProps = {
    ...createProperties(),
    onDayScroll,
    root: { current: grid.root },
    ...change,
  };
  const { rerender, result } = renderHook(useGridScroll, {
    initialProps,
    wrapper: createRouterQueryWrapper(),
  });

  return {
    ...grid,
    onDayScroll,
    rerender: (next) => {
      rerender({ ...initialProps, ...next });
    },
    result,
  };
}

describe(useGridScroll, () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useGridScroll(createProperties()), {
      wrapper: createRouterQueryWrapper(),
    });

    expect(result.current).toStrictEqual({ window: [0, 2000] });
  });

  it("draws the start of the period until the page is measured", () => {
    const { heading, hours, result } = setup({
      geometry: createGeometry(500),
      width: 0,
    });

    expect(result.current.window).toStrictEqual([3500, 4524]);
    expect([heading.scrollLeft, hours.scrollTop]).toStrictEqual([0, 0]);
  });

  it("opens every row at the period's first day, and the hours at the morning", () => {
    const { gutter, heading, hours } = setup();

    expect([heading.scrollLeft, hours.scrollLeft]).toStrictEqual([700, 700]);
    expect([gutter.scrollTop, hours.scrollTop]).toStrictEqual([436, 436]);
  });

  it("opens a period wider than the page at the link's day, short of the days after it", () => {
    const wide = { geometry: createGeometry(500) };

    expect(setup({ ...wide, anchorDay: "2026-03-10" }).hours.scrollLeft).toBe(
      4500,
    );
    expect(setup({ ...wide, anchorDay: "2026-03-14" }).hours.scrollLeft).toBe(
      6300,
    );
  });

  it("moves every row with the one scrolled", () => {
    const { gutter, heading, hours } = setup();

    scrollTo(heading, 720);

    expect(hours.scrollLeft).toBe(720);

    hours.scrollTop = 90;
    fireEvent.scroll(hours);

    expect(gutter.scrollTop).toBe(90);
  });

  it("tells the events' labels how much of the hours the headings cover as the page scrolls", () => {
    const { heading, hours, root } = setup();
    const readCovered = (): string =>
      root.style.getPropertyValue("--grid-covered");

    expect(readCovered()).toBe("0px");

    vi.spyOn(heading, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 0, 700, 34),
    );
    vi.spyOn(hours, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, -266, 700, 1536),
    );
    fireEvent.scroll(document);

    expect(readCovered()).toBe("300px");
  });

  it("ignores a scroll of anything inside the rows", () => {
    const { heading, hours, onDayScroll } = setup();
    const list = document.createElement("div");

    hours.append(list);
    scrollTo(list, 50);

    expect(heading.scrollLeft).toBe(700);
    expect(onDayScroll).not.toHaveBeenCalled();
  });

  it("reports the day in the middle once it is past the period, and once alone", () => {
    const { hours, onDayScroll } = setup();

    scrollTo(hours, 900);

    expect(onDayScroll).not.toHaveBeenCalled();

    scrollTo(hours, 1200);
    scrollTo(hours, 1210);

    expect(onDayScroll).toHaveBeenCalledExactlyOnceWith("2026-03-16");
  });

  it("holds the place scrolled to as the link takes its day and the days before it widen", () => {
    const { hours, rerender } = setup();

    scrollTo(hours, 1250);
    rerender({
      // A week's link opens on its Sunday, whichever day was reported.
      anchorDay: "2026-03-15",
      geometry: createGeometry(200),
      period: ["2026-03-15", "2026-03-21"],
    });

    // Half into 13 March, as before.
    expect(hours.scrollLeft).toBe(2500);
  });

  it("opens a day at itself, wherever in its week the page was", () => {
    const { hours, rerender } = setup({ geometry: createGeometry(500) });

    scrollTo(hours, 4700);
    rerender({
      geometry: createGeometry(700),
      period: ["2026-03-08", "2026-03-08"],
    });

    expect(hours.scrollLeft).toBe(4900);
  });

  it("holds the place as the days around it widen", () => {
    const { hours, rerender } = setup();

    scrollTo(hours, 750);
    rerender({ geometry: createGeometry(200) });

    expect(hours.scrollLeft).toBe(1500);
  });

  it("forgets a day reported once scrolled back into the period", () => {
    const { hours, rerender } = setup();

    scrollTo(hours, 1250);
    scrollTo(hours, 750);
    rerender({ anchorDay: "2026-03-15", period: ["2026-03-15", "2026-03-21"] });

    expect(hours.scrollLeft).toBe(1400);
  });

  it("opens at the link's day when something else changes it", () => {
    const { hours, rerender } = setup();

    scrollTo(hours, 750);
    rerender({ anchorDay: "2026-03-01", period: ["2026-03-01", "2026-03-07"] });

    expect(hours.scrollLeft).toBe(0);
  });
});
