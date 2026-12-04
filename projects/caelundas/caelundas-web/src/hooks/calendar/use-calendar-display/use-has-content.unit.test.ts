import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useHasContent } from "./use-has-content";

describe(useHasContent, () => {
  it("reads undefined and null as empty", () => {
    expect(
      renderHook(() => useHasContent(undefined)).result.current.hasContent,
    ).toBe(false);
    expect(
      renderHook(() => useHasContent(null)).result.current.hasContent,
    ).toBe(false);
  });

  it("reads anything else as content, falsy values included", () => {
    expect(renderHook(() => useHasContent("")).result.current.hasContent).toBe(
      true,
    );
    expect(renderHook(() => useHasContent(0)).result.current.hasContent).toBe(
      true,
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useHasContent("x"));

    expect(result.current).toStrictEqual({ hasContent: true });
  });
});
