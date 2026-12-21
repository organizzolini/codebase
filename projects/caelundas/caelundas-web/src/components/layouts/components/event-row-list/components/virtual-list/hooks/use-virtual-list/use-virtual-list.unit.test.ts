import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  UNMEASURED_HEIGHT,
  UNMEASURED_WIDTH,
} from "../../virtual-list.constants";

import { useVirtualList } from "./use-virtual-list";

import type { UIEvent } from "react";

const ROWS = Array.from({ length: 100 }, (_, index) => `Row ${String(index)}`);
const SIZE = {
  viewportHeight: UNMEASURED_HEIGHT,
  viewportWidth: UNMEASURED_WIDTH,
};
const getRowHeight = (): number => 40;

const scrollTo = (scrollTop: number): UIEvent<HTMLDivElement> =>
  ({ currentTarget: { scrollTop } }) as UIEvent<HTMLDivElement>;

describe(useVirtualList, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useVirtualList(ROWS, getRowHeight, { size: SIZE }),
    );

    expect(result.current).toStrictEqual({
      handleScroll: expect.any(Function),
      offsets: expect.any(Array),
      shownRows: expect.any(Array),
      start: 0,
      viewportWidth: expect.any(Number),
    });
  });

  it("draws only the top of a long list it cannot measure", () => {
    const { result } = renderHook(() =>
      useVirtualList(ROWS, getRowHeight, { size: SIZE }),
    );

    expect(result.current.start).toBe(0);
    expect(result.current.shownRows[0]).toBe("Row 0");
    expect(result.current.shownRows.length).toBeLessThan(40);
  });

  it("lays the rows end to end", () => {
    const { result } = renderHook(() =>
      useVirtualList(ROWS, getRowHeight, { size: SIZE }),
    );

    expect(result.current.offsets.at(-1)).toBe(4000);
  });

  it("slides the window on with a scroll", () => {
    const { result } = renderHook(() =>
      useVirtualList(ROWS, getRowHeight, { size: SIZE }),
    );

    act(() => {
      result.current.handleScroll(scrollTo(2000));
    });

    expect(result.current.start).toBeGreaterThan(0);
  });

  it("calls back once when a scroll brings the last row into view", () => {
    const onReachEnd = vi.fn<() => void>();
    const { result } = renderHook(() =>
      useVirtualList(ROWS.slice(0, 10), getRowHeight, {
        onReachEnd,
        size: SIZE,
      }),
    );

    act(() => {
      result.current.handleScroll(scrollTo(0));
    });

    expect(onReachEnd).not.toHaveBeenCalled();

    act(() => {
      result.current.handleScroll(scrollTo(1));
    });
    act(() => {
      result.current.handleScroll(scrollTo(2));
    });

    expect(onReachEnd).toHaveBeenCalledTimes(1);
  });

  it("returns the same members across a rerender with the same inputs", () => {
    const { rerender, result } = renderHook(() =>
      useVirtualList(ROWS, getRowHeight, { size: SIZE }),
    );
    const first = result.current;

    rerender();

    expect(result.current.handleScroll).toBe(first.handleScroll);
    expect(result.current.offsets).toBe(first.offsets);
    expect(result.current.shownRows).toBe(first.shownRows);
  });
});
