import { useEffect, useRef as useReference } from "react";

import type { QueryFacetModel } from "../../query-strip.types";
import type { UseRemovalFocusResult } from "./use-removal-focus.types";

// 🔐 Private Constants

/** A facet as `QueryFacet` draws it. */
const FACET_SELECTOR = '[data-slot="query-facet"]';

// 🧩 Hook

/**
 * Moves focus to a removed facet's neighbor, which its menu cannot return to.
 */
export function useRemovalFocus(
  given: readonly QueryFacetModel[],
): UseRemovalFocusResult {
  // 🪝 Hooks
  const strip = useReference<HTMLDivElement>(null);
  const pending = useReference<{ count: number; index: number }>(null);

  // 🏗 Setup

  // 💪 Handlers
  const facets = given.map((facet, index) => {
    const { actions, options } = facet;
    const onRemove = options?.onRemove;
    const remember = (): void => {
      const length =
        strip.current?.querySelectorAll(FACET_SELECTOR).length ?? 0;

      pending.current = { count: length, index };
    };

    const hasActions = actions !== undefined && actions.strip !== "select";

    if (!hasActions && onRemove === undefined) return facet;

    return {
      ...facet,
      ...(hasActions
        ? {
            actions: {
              ...actions,
              onRemove: () => {
                remember();
                actions.onRemove?.();
              },
            },
          }
        : {}),
      ...(onRemove === undefined
        ? {}
        : {
            options: {
              ...options,
              onRemove: () => {
                remember();
                onRemove();
              },
            },
          }),
    };
  });

  // ♻️ Lifecycle
  // The caller may remove at once or later, so every render looks.
  useEffect(() => {
    const removal = pending.current;
    const drawn = [...(strip.current?.querySelectorAll(FACET_SELECTOR) ?? [])];

    if (removal === null || drawn.length >= removal.count) return;

    pending.current = null;
    const { index } = removal;
    let next: HTMLButtonElement | null | undefined;

    // Loops rather than callbacks keep the call stacks shallow.
    for (const facet of drawn.slice(index)) {
      next ??= facet.querySelector("button");
    }
    next ??= drawn[index - 1]?.querySelector("button");
    const opener = strip.current?.querySelector<HTMLButtonElement>(
      "[data-strip-trigger] button",
    );

    (next ?? opener)?.focus();
  });

  // 🎁 Result
  return {
    facets,
    ref: (element) => {
      strip.current = element;
    },
  };
}

// 🔏 Private Functions
