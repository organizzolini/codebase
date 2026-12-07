import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FALLBACK_DRAWING_SIZE } from "../../../components/meander/meander-card/meander-card.constants";

import { useMeanderCard } from "./use-meander-card";

const { formatCode, readDrawingSize, toSvgDataUri } = renderHook(() =>
  useMeanderCard(),
).result.current;

describe(useMeanderCard, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeanderCard());

    expect(result.current).toStrictEqual({
      formatCode: expect.any(Function) as unknown,
      readDrawingSize: expect.any(Function) as unknown,
      toSvgDataUri: expect.any(Function) as unknown,
    });
  });

  describe(formatCode, () => {
    it("spells the repeats as r<n> after the code", () => {
      expect(formatCode("01x01y0001", 12)).toBe("01x01y0001r12");
    });
  });

  describe(readDrawingSize, () => {
    it("reads the width and height the SVG was drawn at", () => {
      expect(
        readDrawingSize('<svg xmlns="x" width="40.5" height="20"></svg>'),
      ).toStrictEqual({ height: 20, width: 40.5 });
    });

    it("falls back when the SVG names no size", () => {
      expect(readDrawingSize("<svg></svg>")).toStrictEqual(
        FALLBACK_DRAWING_SIZE,
      );
    });
  });

  describe(toSvgDataUri, () => {
    it("wraps the SVG as an encoded data URI", () => {
      expect(toSvgDataUri("<svg a=1/>")).toBe(
        `data:image/svg+xml;charset=utf-8,${encodeURIComponent("<svg a=1/>")}`,
      );
    });
  });
});
