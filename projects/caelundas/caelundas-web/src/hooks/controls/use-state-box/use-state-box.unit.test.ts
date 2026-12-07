import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStateBox } from "./use-state-box";

import type { BoxState } from "../../../components/controls/state-box/state-box.types";

function classesOf(state: BoxState, radio: boolean): string {
  return renderHook(() => useStateBox(state, radio)).result.current.className;
}

describe(useStateBox, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStateBox("checked", false));

    expect(result.current).toStrictEqual({ className: expect.any(String) });
  });

  it("rounds a radio and squares a checkbox", () => {
    expect(classesOf("checked", true)).toContain("rounded-full");
    expect(classesOf("checked", false)).toContain("rounded-[4px]");
  });

  it("fills a box solid unless it is empty", () => {
    expect(classesOf("unchecked", false)).not.toBe(classesOf("checked", false));
    expect(classesOf("checked", false)).toBe(classesOf("indeterminate", false));
  });
});
