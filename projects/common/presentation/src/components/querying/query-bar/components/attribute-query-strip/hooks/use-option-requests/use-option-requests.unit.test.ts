import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useOptionRequests } from "./use-option-requests";

describe(useOptionRequests, () => {
  it("asks once for each attribute still without values", () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();
    const { rerender, result } = renderHook(() =>
      useOptionRequests({
        failedAttributes: [],
        onLoadOptions,
        unloaded: new Set(["color", "shape"]),
      }),
    );

    result.current.load("shape");
    rerender();
    result.current.load("shape");
    result.current.load("size");

    expect(onLoadOptions).toHaveBeenCalledExactlyOnceWith("shape");
  });

  it("asks again for one that failed", () => {
    const onLoadOptions = vi.fn<(attribute: string) => void>();
    const none: readonly string[] = [];
    const { rerender, result } = renderHook(
      (failedAttributes: readonly string[]) =>
        useOptionRequests({
          failedAttributes,
          onLoadOptions,
          unloaded: new Set(["color"]),
        }),
      { initialProps: none },
    );

    result.current.load("color");
    rerender(["color"]);
    result.current.load("color");

    expect(onLoadOptions).toHaveBeenCalledTimes(2);
  });
});
