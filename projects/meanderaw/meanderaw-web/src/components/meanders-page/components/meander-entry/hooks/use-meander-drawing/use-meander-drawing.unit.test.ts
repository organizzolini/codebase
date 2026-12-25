import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MEANDER } from "../../../../../../../testing/meanders-page-api";

import { useMeanderDrawing } from "./use-meander-drawing";

describe(useMeanderDrawing, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeanderDrawing(MEANDER, 3));
    const svg = decodeURIComponent(
      result.current.source.split(",", 2)[1] ?? "",
    );

    // Two columns in a width of 30 are 24 wide, the margins the other 6.
    expect(result.current).toStrictEqual({
      height: 67.5,
      source: result.current.source,
      width: 78,
    });
    expect(svg).toContain('<path d="M3 15H27" stroke="black"/>');
    expect(svg).toContain(
      '<use href="#unit" x="24"/><use href="#unit" x="48"/></svg>',
    );
  });

  it("moves a meander of two repeats along by both", () => {
    // Two repeats of two columns are 48 wide, the margins the other 6.
    const { result } = renderHook(() =>
      useMeanderDrawing(
        { ...MEANDER, repeats: 2, svg: MEANDER.svg.replace("30", "54") },
        2,
      ),
    );

    expect(result.current.width).toBe(102);
    expect(decodeURIComponent(result.current.source)).toContain(
      '<use href="#unit" x="48"/></svg>',
    );
  });

  it("draws nothing from what is no drawing", () => {
    const { result } = renderHook(() =>
      useMeanderDrawing({ ...MEANDER, svg: "" }, 1),
    );

    expect([result.current.width, result.current.height]).toStrictEqual([0, 0]);
  });
});
