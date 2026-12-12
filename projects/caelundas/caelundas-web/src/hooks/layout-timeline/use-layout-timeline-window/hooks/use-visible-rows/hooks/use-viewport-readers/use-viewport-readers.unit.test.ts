import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useViewportReaders } from "./use-viewport-readers";

describe(useViewportReaders, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useViewportReaders());

    expect(result.current).toStrictEqual({
      readRowBoxes: expect.any(Function),
      readViewport: expect.any(Function),
    });
  });

  it("reads each row's id and height in order", () => {
    const { result } = renderHook(() => useViewportReaders());
    const viewport = document.createElement("div");

    viewport.innerHTML =
      '<div data-gantt-row data-gantt-row-id="a"></div><div data-gantt-row></div>';

    expect(result.current.readRowBoxes(viewport)).toStrictEqual([
      { height: 0, id: "a" },
      { height: 0, id: "" },
    ]);
  });

  it("reads the body's height, and no scroll while nothing is laid out", () => {
    const { result } = renderHook(() => useViewportReaders());

    expect(
      result.current.readViewport(document.createElement("div")),
    ).toStrictEqual({ scrollTop: 0, viewportHeight: 0 });
  });

  it("returns the same functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useViewportReaders());
    const first = result.current;

    rerender();

    expect(result.current.readRowBoxes).toBe(first.readRowBoxes);
    expect(result.current.readViewport).toBe(first.readViewport);
  });
});
