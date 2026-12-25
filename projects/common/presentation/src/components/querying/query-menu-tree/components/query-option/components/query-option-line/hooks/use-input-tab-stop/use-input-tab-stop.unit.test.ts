import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useInputTabStop } from "./use-input-tab-stop";

describe(useInputTabStop, () => {
  it("puts its element's controls in the tab order only while tabbable", () => {
    const slot = document.createElement("div");
    const button = document.createElement("button");
    slot.append(button);
    const { rerender, result } = renderHook(
      (isTabbable: boolean) => useInputTabStop(isTabbable),
      {
        initialProps: false,
      },
    );
    result.current.current = slot;

    rerender(false);

    expect(button.tabIndex).toBe(-1);

    rerender(true);

    expect(button.tabIndex).toBe(0);
  });
});
