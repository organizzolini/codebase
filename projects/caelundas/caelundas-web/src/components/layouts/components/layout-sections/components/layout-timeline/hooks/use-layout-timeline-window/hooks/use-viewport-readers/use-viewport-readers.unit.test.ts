import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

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

  it("reads only the part of a body the window shows", () => {
    const { result } = renderHook(() => useViewportReaders());
    const viewport = document.createElement("div");

    Object.defineProperty(viewport, "clientHeight", { value: 5000 });
    vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, -1000, 800, 5000),
    );
    viewport.innerHTML = "<div data-gantt-row></div>";
    vi.spyOn(
      viewport.firstElementChild as HTMLElement,
      "getBoundingClientRect",
    ).mockReturnValue(new DOMRect(0, -1000, 800, 44));

    expect(result.current.readViewport(viewport)).toStrictEqual({
      scrollTop: 1000,
      viewportHeight: globalThis.innerHeight,
    });
  });

  it("returns the same functions across a rerender", () => {
    expect(readChangedMembers(() => useViewportReaders())).toStrictEqual([]);
  });
});
