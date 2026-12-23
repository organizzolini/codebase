import { renderHook } from "@testing-library/react";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { useReaderHint } from "./use-reader-hint";

const { isHintSeen, markHintSeen } = renderHook(() => useReaderHint()).result
  .current;

describe(useReaderHint, () => {
  beforeEach(() => {
    globalThis.localStorage.clear();
  });

  afterAll(() => {
    globalThis.localStorage.clear();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useReaderHint());

    expect(result.current).toStrictEqual({
      isHintSeen: expect.any(Function) as unknown,
      markHintSeen: expect.any(Function) as unknown,
    });
  });

  it("has not seen the hint before it is dismissed", () => {
    expect(isHintSeen()).toBe(false);
  });

  it("remembers that the hint was dismissed", () => {
    markHintSeen();

    expect(isHintSeen()).toBe(true);
  });
});
