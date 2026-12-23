import type {
  QueryMenuRow,
  QueryOptionTree,
} from "../../../../query-menu-tree.types";
import type {
  UseQueryOptionHandlersOptions,
  UseQueryOptionHandlersResult,
} from "./use-query-option-handlers.types";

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
  const linkSelector = '[data-slot="query-option-link"]';

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const onClick: UseQueryOptionHandlersResult["onClick"] = (event) => {
    // A click inside a nested row reaches here too, but is that row's.
    if (
      event.target instanceof Element &&
      event.target.closest('[role="treeitem"]') === event.currentTarget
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
    } else if (isLink && event.target.closest(linkSelector) !== null) {
      // A click focuses the link; the keys are the row's.
      event.currentTarget.focus();
    }
  };
  const onKeyDown: UseQueryOptionHandlersResult["onKeyDown"] = (event) => {
    // A key on a link, or in a nested row, is not this row's.
    if (event.target !== event.currentTarget || openMenuFromKey(event)) {
      return;
    }

    if (isLink && (event.key === "Enter" || event.key === " ")) {
      // The link's click reaches the row, which picks.
      event.preventDefault();
      event.currentTarget.querySelector<HTMLElement>(linkSelector)?.click();
    } else {
      tree.onKeyDown(event, row);
    }
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { onClick, onFocus, onKeyDown };
}
