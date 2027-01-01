import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { usePhoneLayout } from "./use-phone-layout";

import type { UsePhoneLayoutOptions } from "./use-phone-layout.types";

const onChange = vi.fn<UsePhoneLayoutOptions["onChange"]>();

/** Opens a link to a layout on a screen of a width, and draws it again. */
function open(width: number, layout: string): void {
  vi.stubGlobal("innerWidth", width);

  const { rerender } = renderHook(() => {
    usePhoneLayout({ onChange, value: { display: ["a"], layout } });
  });

  rerender();
}

describe(usePhoneLayout, () => {
  beforeEach(() => {
    onChange.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("leaves a wide screen's grid, and a phone's other layouts", () => {
    open(768, "grid");
    open(767, "table");

    expect(onChange).not.toHaveBeenCalled();
  });

  it("turns a phone's grid into the list once, in its place in the history", () => {
    open(767, "grid");

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      { display: ["a"], layout: "list" },
      { replace: true, resetScroll: false },
    );
  });
});
