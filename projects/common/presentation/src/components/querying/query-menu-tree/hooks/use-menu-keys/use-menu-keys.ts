import { useMemo } from "react";

import { INPUT_SELECTOR, LINK_SELECTOR } from "../../query-menu-tree.constants";
import { useMenuValues } from "../use-menu-values/use-menu-values";

import type {
  Modifiers,
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { UseMenuValuesResult } from "../use-menu-values/use-menu-values.types";
import type { UseMenuKeysResult } from "./use-menu-keys.types";

// 🧩 Hook

/**
 * Reads what a key or press does to a menu row.
 */
export function useMenuKeys(): UseMenuKeysResult {
  // 🪝 Hooks
  const { hasBox } = useMenuValues();

  // 🏗 Setup

  // 💪 Handlers
  const readKey = useMemo(() => makeReadKey(hasBox), [hasBox]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { isModified, pressInputOrLink, readKey };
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

/** Whether a click or key carries a modifier, so opens a link elsewhere. */
function isModified(event: Readonly<Modifiers>): boolean {
  return event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
}

/** Whether a key presses the row: Enter or Space, or Right or Left on a branch that opens or closes. */
function isPress(key: string, row: QueryMenuRow): boolean {
  if (key === "Enter" || key === " ") {
    return true;
  }

  return (
    (key === "ArrowRight" && row.isBranch && !row.isExpanded) ||
    (key === "ArrowLeft" && row.isExpanded)
  );
}

/** What a key does on the row at an index, if anything: arrows move, Enter and Space press. */
function makeReadKey(
  hasBox: UseMenuValuesResult["hasBox"],
): (
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
) => QueryMenuKeyAction | undefined {
  return (
    key: string,
    rows: readonly QueryMenuRow[],
    index: number,
  ): QueryMenuKeyAction | undefined => {
    const row = rows[index];

    if (row === undefined) {
      return undefined;
    }

    const target =
      toStep(key, rows, index) ?? toBranchMove(key, row, rows[index + 1]);

    if (target !== undefined) {
      return { key: target, kind: "move" };
    }

    if (key === " " && row.isBranch && hasBox(row.node, true)) {
      return { kind: "check" };
    }

    return isPress(key, row) ? { kind: "press" } : undefined;
  };
}

/**
 * Focuses a row's input or follows its link, and says whether it had either.
 */
function pressInputOrLink(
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

/** The row Right or Left moves to: into an open branch, or out to the parent of a closed row. */
function toBranchMove(
  key: string,
  row: QueryMenuRow,
  next: QueryMenuRow | undefined,
): string | undefined {
  if (key === "ArrowRight") {
    return next?.parent === row.key ? next.key : undefined;
  }

  return key === "ArrowLeft" && !row.isExpanded ? row.parent : undefined;
}

/** The row Down or Up moves to. */
function toStep(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): string | undefined {
  if (key === "ArrowDown") {
    return rows[index + 1]?.key;
  }

  return key === "ArrowUp" ? rows[index - 1]?.key : undefined;
}
