import { renderHook } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { FONT_SIZES } from "../../reader.constants";

import { useFontSize } from "./use-font-size";

const { readFontSize, stepFontSize, writeFontSize } = renderHook(() =>
  useFontSize(),
).result.current;

describe(useFontSize, () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  afterAll(() => {
    globalThis.localStorage.clear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useFontSize());

    expect(result.current).toStrictEqual({
      readFontSize: expect.any(Function) as unknown,
      stepFontSize: expect.any(Function) as unknown,
      writeFontSize: expect.any(Function) as unknown,
    });
  });

  it("has no size until one is written", () => {
    expect(readFontSize()).toBeUndefined();
  });

  it("reads back the size written", () => {
    const [, second] = FONT_SIZES;

    writeFontSize(second ?? "medium");

    expect(readFontSize()).toBe(second);
  });

  it("steps up and down, staying at the ends of the range", () => {
    const [first, second] = FONT_SIZES;
    const last = FONT_SIZES.at(-1);

    expect(stepFontSize(first ?? "medium", 1)).toBe(second);
    expect(stepFontSize(first ?? "medium", -1)).toBe(first);
    expect(stepFontSize(last ?? "medium", 1)).toBe(last);
  });
});
