import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventTagChanges } from "./use-event-tag-changes";

describe(useEventTagChanges, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventTagChanges());

    expect(result.current).toStrictEqual({
      toEventTagChanges: expect.any(Function),
    });
  });

  it("lists the rows whose picks changed, each tag once", () => {
    const { result } = renderHook(() => useEventTagChanges());
    const onSelect = vi.fn<() => void>();
    const items = [
      { checked: false, depth: 0, id: "root", label: "Sign", onSelect },
      { checked: false, depth: 1, id: "transit", label: "Transit", onSelect },
      { checked: true, depth: 2, id: "full", label: "Full", onSelect },
    ];

    expect(
      result.current.toEventTagChanges(items, ["root", "transit", "transit"]),
    ).toStrictEqual([
      { checked: true, id: "root" },
      { checked: true, id: "transit" },
      { checked: false, id: "full" },
    ]);
    expect(result.current.toEventTagChanges(items, ["transit"])).toStrictEqual([
      { checked: true, id: "transit" },
      { checked: false, id: "full" },
    ]);
  });

  it("leaves out disabled rows", () => {
    const { result } = renderHook(() => useEventTagChanges());
    const onSelect = vi.fn<() => void>();
    const items = [
      {
        checked: false,
        depth: 0,
        disabled: true,
        id: "root",
        label: "Sign",
        onSelect,
      },
    ];

    expect(result.current.toEventTagChanges(items, ["root"])).toStrictEqual([]);
  });

  it("returns the same function across renders", () => {
    const { rerender, result } = renderHook(() => useEventTagChanges());
    const first = result.current.toEventTagChanges;

    rerender();

    expect(result.current.toEventTagChanges).toBe(first);
  });
});
