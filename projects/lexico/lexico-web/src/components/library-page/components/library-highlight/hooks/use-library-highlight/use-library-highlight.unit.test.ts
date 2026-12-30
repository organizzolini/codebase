import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLibraryHighlight } from "./use-library-highlight";

const { highlightSegments } = renderHook(() => useLibraryHighlight()).result
  .current;

describe(useLibraryHighlight, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLibraryHighlight());

    expect(result.current).toStrictEqual({
      highlightSegments: expect.any(Function) as unknown,
    });
  });

  it("bolds the ranges reported for the field", () => {
    expect(
      highlightSegments("abcd", "title", [
        { end: 3, field: "title", start: 1 },
      ]),
    ).toStrictEqual([
      { bold: false, text: "a" },
      { bold: true, text: "bc" },
      { bold: false, text: "d" },
    ]);
  });

  it("ignores the ranges of another field", () => {
    expect(
      highlightSegments("abcd", "title", [
        { end: 3, field: "other", start: 1 },
      ]),
    ).toStrictEqual([{ bold: false, text: "abcd" }]);
  });
});
