import type {
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { BoxKey, SearchCaret } from "./use-query-menu-highlight.types";

// 🌎 Public Functions

/** Whether a key is the box's alone: an IME's, or a modified arrow. */
export function isBoxKey({
  altKey,
  ctrlKey,
  key,
  metaKey,
  nativeEvent,
}: Readonly<BoxKey>): boolean {
  const isModified = altKey || ctrlKey || metaKey;

  return nativeEvent.isComposing || (isModified && key.startsWith("Arrow"));
}

/**
 * Whether a search box's key is the highlighted row's, rather than the caret's.
 */
export function isRowKey(
  key: string,
  { selectionStart, value }: Readonly<SearchCaret>,
): boolean {
  // Right and Left are the caret's while it has text to move through.
  return (
    ["ArrowDown", "ArrowUp", "Enter"].includes(key) ||
    (key === "ArrowRight" && selectionStart === value.length) ||
    (key === "ArrowLeft" && value === "")
  );
}

/** Where Down or Up comes in while no row is highlighted. */
export function toEndMove(
  key: string,
  rows: readonly QueryMenuRow[],
): QueryMenuKeyAction | undefined {
  const end = { ArrowDown: rows[0], ArrowUp: rows.at(-1) }[key];

  return end && { key: end.key, kind: "move" };
}

// 🔏 Private Functions
