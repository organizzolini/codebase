import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuHighlight } from "./use-query-menu-highlight";

import type { QueryMenuRow } from "../../query-menu-tree.types";

// 🔐 Private Constants

const ROWS: readonly QueryMenuRow[] = ["even", "odd"].map((value) => ({
  depth: 0,
  isBranch: false,
  isExpanded: false,
  key: value,
  node: { label: value, value },
  parent: undefined,
}));

describe(useQueryMenuHighlight, () => {
  it("leads with the first row when told, moves, presses and clears", () => {
    const onMove = vi.fn<(key: string) => void>();
    const onPress = vi.fn<(row: QueryMenuRow) => void>();
    const { result } = renderHook(() =>
      useQueryMenuHighlight(ROWS, {
        isCapped: () => false,
        leads: true,
        onMove,
        onPress,
      }),
    );

    expect(result.current.highlighted).toBe("even");

    /** A search box wired to the hook as it now stands. */
    const press = (key: string): void => {
      const box = render(
        createElement("input", { onKeyDown: result.current.onKeyDown }),
      );

      fireEvent.keyDown(screen.getByRole("textbox"), { key });
      box.unmount();
    };

    press("ArrowDown");

    expect(onMove).toHaveBeenCalledExactlyOnceWith("odd");
    expect(result.current.activeId).toBe(`${result.current.idPrefix}-odd`);

    press("Enter");

    expect(onPress).toHaveBeenCalledExactlyOnceWith(ROWS[1], true);

    act(() => {
      result.current.clear();
    });

    expect(result.current.highlighted).toBe("even");
  });

  it.each([
    ["composing Enter", { isComposing: true, key: "Enter" }],
    ["composing Down", { isComposing: true, key: "ArrowDown" }],
    ["Alt and Down", { altKey: true, key: "ArrowDown" }],
    ["Meta and Down", { key: "ArrowDown", metaKey: true }],
    ["Ctrl and Down", { ctrlKey: true, key: "ArrowDown" }],
  ])("leaves %s to the box", (_name, init) => {
    cleanup();

    const onMove = vi.fn<(key: string) => void>();
    const onPress = vi.fn<(row: QueryMenuRow) => void>();
    const { result } = renderHook(() =>
      useQueryMenuHighlight(ROWS, {
        isCapped: () => false,
        leads: true,
        onMove,
        onPress,
      }),
    );

    render(createElement("input", { onKeyDown: result.current.onKeyDown }));

    expect(fireEvent.keyDown(screen.getByRole("textbox"), init)).toBe(true);
    expect(onMove).not.toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });
});
