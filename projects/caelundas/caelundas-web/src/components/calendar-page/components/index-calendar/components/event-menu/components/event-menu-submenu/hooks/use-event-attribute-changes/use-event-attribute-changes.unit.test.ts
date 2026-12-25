import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventAttributeChanges } from "./use-event-attribute-changes";

describe(useEventAttributeChanges, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventAttributeChanges());

    expect(result.current).toStrictEqual({
      toEventAttributeChanges: expect.any(Function),
    });
  });

  it("lists the rows whose picks changed, each attribute once", () => {
    const { result } = renderHook(() => useEventAttributeChanges());
    const onSelect = vi.fn<() => void>();
    const items = [
      { checked: false, depth: 0, id: "sign", label: "Sign", onSelect },
      { checked: false, depth: 1, id: "leo", label: "Leo", onSelect },
      { checked: true, depth: 1, id: "aries", label: "Aries", onSelect },
    ];

    expect(
      result.current.toEventAttributeChanges(items, ["sign", "leo", "leo"]),
    ).toStrictEqual([
      { checked: true, id: "sign" },
      { checked: true, id: "leo" },
      { checked: false, id: "aries" },
    ]);
    expect(
      result.current.toEventAttributeChanges(items, ["leo"]),
    ).toStrictEqual([
      { checked: true, id: "leo" },
      { checked: false, id: "aries" },
    ]);
  });

  it("leaves out disabled rows", () => {
    const { result } = renderHook(() => useEventAttributeChanges());
    const onSelect = vi.fn<() => void>();
    const items = [
      {
        checked: false,
        depth: 0,
        disabled: true,
        id: "sign",
        label: "Sign",
        onSelect,
      },
    ];

    expect(
      result.current.toEventAttributeChanges(items, ["sign"]),
    ).toStrictEqual([]);
  });

  it("returns the same function across renders", () => {
    const { rerender, result } = renderHook(() => useEventAttributeChanges());
    const first = result.current.toEventAttributeChanges;

    rerender();

    expect(result.current.toEventAttributeChanges).toBe(first);
  });
});
