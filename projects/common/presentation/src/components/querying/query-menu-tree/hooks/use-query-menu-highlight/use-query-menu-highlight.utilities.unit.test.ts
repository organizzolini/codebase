import { describe, expect, it } from "vitest";

import {
  isBoxKey,
  isRowKey,
  toEndMove,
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

describe("query menu highlight utilities", () => {
  describe(isBoxKey, () => {
    it("keeps a modified arrow, and leaves a modified Enter to the row", () => {
      const plain = {
        altKey: false,
        ctrlKey: false,
        metaKey: true,
        nativeEvent: { isComposing: false },
      };

      expect(isBoxKey({ ...plain, key: "ArrowDown" })).toBe(true);
      expect(isBoxKey({ ...plain, key: "Enter" })).toBe(false);
    });
  });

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
});
