import { describe, expect, it } from "vitest";

import {
  isRowKey,
  pressHeld,
  toEndMove,
  toRowId,
} from "./use-query-menu-highlight.utilities";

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

const NO_MODIFIERS = {
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
};

describe("query menu highlight utilities", () => {
  describe(isRowKey, () => {
    it("leaves Left and Right to the caret while it has text to cross", () => {
      const empty = { selectionStart: 0, value: "" };
      const atStart = { selectionStart: 0, value: "o" };
      const atEnd = { selectionStart: 1, value: "o" };

      expect(isRowKey("ArrowLeft", empty)).toBe(true);
      expect(isRowKey("ArrowRight", empty)).toBe(true);
      expect(isRowKey("ArrowLeft", atEnd)).toBe(false);
      expect(isRowKey("ArrowRight", atEnd)).toBe(true);
      expect(isRowKey("ArrowRight", atStart)).toBe(false);
      expect(isRowKey("Enter", atStart)).toBe(true);
      expect(isRowKey(" ", empty)).toBe(false);
    });
  });

  describe(toEndMove, () => {
    it("comes in from either end with Down or Up only", () => {
      expect(toEndMove("ArrowDown", ROWS)).toStrictEqual({
        key: "even",
        kind: "move",
      });
      expect(toEndMove("ArrowUp", ROWS)).toStrictEqual({
        key: "odd",
        kind: "move",
      });
      expect(toEndMove("Enter", ROWS)).toBeUndefined();
      expect(toEndMove("ArrowDown", [])).toBeUndefined();
    });
  });

  describe(pressHeld, () => {
    it("leaves a row with neither an input nor a link", () => {
      const [row] = ROWS;

      expect(
        row && pressHeld(document.createElement("div"), row, NO_MODIFIERS),
      ).toBe(false);
    });
  });

  describe(toRowId, () => {
    it("encodes a key, so that an id holds no space or quote", () => {
      expect(toRowId("menu", 'a b"')).toBe("menu-a%20b%22");
    });
  });
});
