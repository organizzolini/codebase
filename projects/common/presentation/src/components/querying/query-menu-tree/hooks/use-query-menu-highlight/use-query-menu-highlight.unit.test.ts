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

  /** What one key pressed in a search box does to a fresh highlight. */
  function typeKey(
    init: KeyboardEventInit,
    caret: { at?: number; value?: string } = {},
    leads = true,
    rows: readonly QueryMenuRow[] = ROWS,
  ): { isLeft: boolean; moved: string[]; pressed: number } {
    cleanup();

    const moved: string[] = [];
    const onPress = vi.fn<(row: QueryMenuRow) => void>();
    const { result } = renderHook(() =>
      useQueryMenuHighlight(rows, {
        isCapped: () => false,
        leads,
        onMove: (key) => {
          moved.push(key);
        },
        onPress,
      }),
    );
    render(
      createElement("input", {
        defaultValue: caret.value ?? "",
        onKeyDown: result.current.onKeyDown,
      }),
    );
    const box = screen.getByRole<HTMLInputElement>("textbox");

    box.setSelectionRange(caret.at ?? 0, caret.at ?? 0);
    const isLeft = fireEvent.keyDown(box, init);

    return { isLeft, moved, pressed: onPress.mock.calls.length };
  }

  it("keeps a modified arrow, and leaves a modified Enter to the row", () => {
    expect(typeKey({ key: "ArrowDown", metaKey: true }).moved).toStrictEqual(
      [],
    );
    expect(typeKey({ key: "Enter", metaKey: true }).pressed).toBe(1);
  });

  it("leaves Left and Right to the caret while it has text to cross", () => {
    const atStart = { at: 0, value: "o" };
    const atEnd = { at: 1, value: "o" };

    /** A branch, shut or open, for Right and Left to act on. */
    const branch = (isExpanded: boolean): QueryMenuRow[] => [
      {
        depth: 0,
        isBranch: true,
        isExpanded,
        key: "colors",
        node: { children: [], label: "Colors", value: "colors" },
        parent: undefined,
      },
    ];
    const press = (key: string, caret = {}): boolean =>
      typeKey({ key }, caret, true, branch(key === "ArrowLeft")).isLeft;

    // A row's key is the hook's to answer, so the box does not get it.
    expect(press("ArrowLeft")).toBe(false);
    expect(press("ArrowRight")).toBe(false);
    expect(press("ArrowLeft", atEnd)).toBe(true);
    expect(press("ArrowRight", atEnd)).toBe(false);
    expect(press("ArrowRight", atStart)).toBe(true);
    expect(press("Enter", atStart)).toBe(false);
    expect(press(" ")).toBe(true);
  });

  it("comes in from either end with Down or Up only", () => {
    expect(typeKey({ key: "ArrowDown" }, {}, false).moved).toStrictEqual([
      "even",
    ]);
    expect(typeKey({ key: "ArrowUp" }, {}, false).moved).toStrictEqual(["odd"]);
    expect(typeKey({ key: "Enter" }, {}, false).isLeft).toBe(true);
    expect(typeKey({ key: "ArrowDown" }, {}, false, []).isLeft).toBe(true);
  });
});
