import { INPUT_SELECTOR, LINK_SELECTOR } from "../../query-menu-tree.constants";

import type {
  Modifiers,
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { SearchCaret } from "./use-query-menu-highlight.types";

// 🌎 Public Functions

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

/**
 * What Enter does on a row holding an input or a link: focuses or follows it; whether it did.
 */
export function pressHeld(
  element: Element,
  row: QueryMenuRow,
  event: Readonly<Modifiers>,
): boolean {
  if (row.node.input !== undefined) {
    focusInput(element.querySelector(INPUT_SELECTOR));

    return true;
  }

  // A branch's links are its rows', not its own.
  const link = row.isBranch ? null : element.querySelector(LINK_SELECTOR);

  if (link === null) {
    return false;
  }

  clickLink(link, event);

  return true;
}

/** Where Down or Up comes in while no row is highlighted. */
export function toEndMove(
  key: string,
  rows: readonly QueryMenuRow[],
): QueryMenuKeyAction | undefined {
  const end = { ArrowDown: rows[0], ArrowUp: rows.at(-1) }[key];

  return end && { key: end.key, kind: "move" };
}

/** The id a row is drawn with, for the search box to point to. */
export function toRowId(prefix: string, key: string): string {
  return `${prefix}-${encodeURIComponent(key)}`;
}

// 🔏 Private Functions

/** Clicks a row's link, carrying the key's modifiers, so it may open a tab. */
function clickLink(link: Element, event: Readonly<Modifiers>): void {
  const { altKey, ctrlKey, metaKey, shiftKey } = event;

  // The click reaches the row, which picks unless modified.
  link.dispatchEvent(
    new MouseEvent("click", {
      altKey,
      bubbles: true,
      cancelable: true,
      ctrlKey,
      metaKey,
      shiftKey,
    }),
  );
}

/** Focuses the picked control of a row's input, else its first. */
function focusInput(slot: Element | null): void {
  const control =
    slot?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
    slot?.querySelector<HTMLElement>("button, input");

  control?.focus();
}
