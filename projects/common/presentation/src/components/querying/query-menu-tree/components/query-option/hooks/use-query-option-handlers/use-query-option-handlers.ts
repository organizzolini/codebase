import {
  INPUT_SELECTOR,
  LINK_SELECTOR,
} from "./use-query-option-handlers.constants";

import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../../../query-menu-tree.types";
import type {
  Modifiers,
  UseQueryOptionHandlersOptions,
  UseQueryOptionHandlersResult,
} from "./use-query-option-handlers.types";
import type { KeyboardEvent } from "react";

// 🧩 Hook

/**
 * Tells a row's own clicks, focus and keys from those of what it holds.
 */
export function useQueryOptionHandlers(
  row: QueryMenuRow,
  tree: QueryOptionTree,
  options: Readonly<UseQueryOptionHandlersOptions>,
): UseQueryOptionHandlersResult {
  const { isLink, openMenuFromKey } = options;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const onClick: UseQueryOptionHandlersResult["onClick"] = (event) => {
    // A click inside a nested row reaches here too, but is that row's.
    if (
      event.target instanceof Element &&
      event.target.closest('[role="treeitem"]') === event.currentTarget &&
      event.target.closest(INPUT_SELECTOR) === null &&
      // A modified click on a link opens elsewhere, so the reader stays.
      !(isModified(event) && event.target.closest(LINK_SELECTOR) !== null)
    ) {
      if (event.target.closest('[data-slot="query-option-box"]')) {
        tree.onCheck(row);
      } else {
        tree.onPress(row);
      }
    }
  };
  const onFocus: UseQueryOptionHandlersResult["onFocus"] = (event) => {
    // A nested row's focus bubbles here; only the row itself is the tab stop.
    if (event.target === event.currentTarget) {
      tree.onFocus(row.key);
    } else if (
      event.target.closest(INPUT_SELECTOR) !== null &&
      event.target.closest('[role="treeitem"]') === event.currentTarget
    ) {
      // Its row takes the tab stop, so that Tab moves on among its controls.
      tree.onFocus(row.key);
    } else if (isLink && event.target.closest(LINK_SELECTOR) !== null) {
      // A click focuses the link; the keys are the row's.
      event.currentTarget.focus();
    }
  };
  const onKeyDown: UseQueryOptionHandlersResult["onKeyDown"] = (event) => {
    const { currentTarget, key, target } = event;

    // A key on a link or an input, or in a nested row, is not this row's.
    if (target !== currentTarget) {
      leaveInput(event);

      return;
    }

    if (openMenuFromKey(event)) {
      return;
    }

    const isPress = key === "Enter" || key === " ";

    if (isPress && row.node.input !== undefined) {
      event.preventDefault();
      focusInput(currentTarget.querySelector(INPUT_SELECTOR));
    } else if (isPress && isLink) {
      event.preventDefault();
      clickLink(currentTarget.querySelector(LINK_SELECTOR), event);
    } else {
      tree.onKeyDown(event, row);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onClick, onFocus, onKeyDown };
}

// 🔏 Private Functions

/** Clicks a row's link, carrying the key's modifiers, so it may open a tab. */
function clickLink(link: Element | null, event: Readonly<Modifiers>): void {
  const { altKey, ctrlKey, metaKey, shiftKey } = event;

  // The click reaches the row, which picks unless modified.
  link?.dispatchEvent(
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

/** Takes Escape from a row's input back to the row, keeping the menu open. */
function leaveInput(event: KeyboardEvent<HTMLElement>): void {
  const { currentTarget, key, target } = event;

  if (
    key === "Escape" &&
    target instanceof Element &&
    currentTarget.contains(target.closest(INPUT_SELECTOR))
  ) {
    event.preventDefault();
    event.stopPropagation();
    currentTarget.focus();
  }
}
