import { useEffect, useRef as useReference } from "react";

import { COMPACT_DISPLAY } from "../../../../query-bar.constants";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { UseCompactFocusResult } from "./use-compact-focus.types";

// 🧩 Hook

/**
 * Moves the focus to what takes the control's place as Compact is turned on or off.
 */
export function useCompactFocus(value: QueryState): UseCompactFocusResult {
  const compact = value.display.includes(COMPACT_DISPLAY.slug);

  // 🪝 Hooks
  const bar = useReference<HTMLDivElement>(null);
  /** What the reader turned Compact to, until it is drawn. */
  const turned = useReference<boolean | null>(null);

  // 🏗 Setup

  // 💪 Handlers
  // Only the bar's own changes, so neither a load nor a new width takes focus.
  const follow = (next: QueryState): void => {
    const isCompact = next.display.includes(COMPACT_DISPLAY.slug);

    if (isCompact !== compact) turned.current = isCompact;
  };

  // ♻️ Lifecycle
  useEffect(() => {
    if (turned.current !== compact) return;

    turned.current = null;
    // Compact's buttons follow the results, beside the bar.
    bar.current?.parentElement
      ?.querySelector<HTMLElement>(
        compact
          ? '[data-testid="query-sheet-bar"] button'
          : '[aria-label="Settings"] button',
      )
      ?.focus();
  }, [compact]);

  // 🎁 Result
  return { bar, follow };
}
