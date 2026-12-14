import { useCallback } from "react";

import { useNameTint } from "../use-name-tint/use-name-tint";
import { NAME_TINT_PERCENT } from "../use-name-tint/use-name-tint.constants";

import { useEventOutline } from "./hooks/use-event-outline/use-event-outline";

import type { UseOpenGroupsResult } from "./use-open-groups.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Decides which group cards start open, how a card is classed and tinted, and how opening toggles.
 */
export function useOpenGroups(): UseOpenGroupsResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();
  const { getEventOutline } = useEventOutline();

  // 🏗 Setup
  const getCardClassName = useCallback(
    (isOpen: boolean, nested: boolean): string => {
      if (!isOpen) {
        return "max-w-full min-w-0";
      }

      return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "w-fit max-w-full min-w-[min(14rem,100%)] flex-none" : "w-fit max-w-[min(100%,86rem)]"}`;
    },
    [],
  );

  const getInitialOpen = useCallback(
    (id: string | undefined): Set<string> =>
      new Set<string>(id === undefined ? [] : [id]),
    [],
  );

  const toggleOpen = useCallback(
    (open: ReadonlySet<string>, id: string): Set<string> => {
      const next = new Set(open);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    },
    [],
  );

  const getCardStyle = useCallback(
    (color: null | string): CSSProperties => ({
      ...getNameTint(color, NAME_TINT_PERCENT),
      ...getEventOutline(),
    }),
    [getEventOutline, getNameTint],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCardClassName,
    getCardStyle,
    getInitialOpen,
    toggleOpen,
  };
}
