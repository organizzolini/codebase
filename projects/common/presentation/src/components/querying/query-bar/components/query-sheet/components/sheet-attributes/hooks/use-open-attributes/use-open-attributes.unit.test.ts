import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useOpenAttributes } from "./use-open-attributes";

describe(useOpenAttributes, () => {
  it("opens and shuts an attribute, reading it as it opens", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    const { result } = renderHook(() => useOpenAttributes(onOpen));

    act(() => {
      result.current.toggle(["look", "color"], "color");
    });

    expect([...result.current.opened]).toStrictEqual(["look-color"]);

    act(() => {
      result.current.toggle(["look", "color"], "color");
    });

    expect([...result.current.opened]).toStrictEqual([]);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("goes to a root without opening it, and to an attribute open", () => {
    const onOpen = vi.fn<(slug: string) => void>();
    const { result } = renderHook(() => useOpenAttributes(onOpen));

    act(() => {
      result.current.goTo(["look"]);
    });

    expect([...result.current.opened]).toStrictEqual([]);

    act(() => {
      result.current.goTo(["look", "shape"]);
    });

    expect([...result.current.opened]).toStrictEqual(["look-shape"]);
    expect(onOpen).toHaveBeenCalledExactlyOnceWith("shape");
  });
});
