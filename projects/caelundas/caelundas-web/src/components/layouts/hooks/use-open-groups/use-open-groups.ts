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

  // 💪 Handlers
  /**
   * The tint of an open card in its group's color, and the one neutral outline every card shares.
   */
  function getCardStyle(color: null | string): CSSProperties {
    return {
      ...getNameTint(color, NAME_TINT_PERCENT),
      ...getEventOutline(),
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getCardClassName,
    getCardStyle,
    getInitialOpen,
    toggleOpen,
  };
}

// 🔏 Private Functions

/**
 * A card's classes: a pill when closed; open, a row-wide box, or inline inside another card.
 */
function getCardClassName(isOpen: boolean, nested: boolean): string {
  if (!isOpen) {
    return "max-w-full min-w-0";
  }

  return `flex min-w-0 flex-col gap-1 rounded-md border p-1 ${nested ? "w-fit max-w-full min-w-[min(14rem,100%)] flex-none" : "w-fit max-w-[min(100%,86rem)]"}`;
}

/**
 * The ids open to start with: the one asked for, or none.
 */
function getInitialOpen(id: string | undefined): Set<string> {
  return new Set<string>(id === undefined ? [] : [id]);
}

/**
 * The open ids with one more opened, or closed again if it was open.
 */
function toggleOpen(open: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(open);

  if (!next.delete(id)) {
    next.add(id);
  }

  return next;
}
