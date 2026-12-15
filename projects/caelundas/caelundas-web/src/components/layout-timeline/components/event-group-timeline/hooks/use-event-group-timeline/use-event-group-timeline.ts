import { ChevronDown, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { useNameTint } from "../../../../../layouts/hooks/use-name-tint/use-name-tint";
import { GROUP_TINT_PERCENT } from "../../../../../layouts/hooks/use-name-tint/use-name-tint.constants";

import type { UseEventGroupTimelineResult } from "./use-event-group-timeline.types";
import type { CSSProperties, ReactNode } from "react";

// 🧩 Hook

/**
 * Draws a group row's caret and its name pill's class and tint.
 */
export function useEventGroupTimeline(): UseEventGroupTimelineResult {
  // 🪝 Hooks
  const { getNameTint } = useNameTint();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The class and tint of a row's name pill; muted for the events with no value.
   */
  function getRowPill(
    fallback: boolean,
    color?: string,
  ): { className: string; style: CSSProperties | undefined } {
    return {
      className: fallback ? "text-muted-foreground truncate" : "truncate",
      style: getNameTint(color ?? null, GROUP_TINT_PERCENT),
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return { createRowCaret, getRowPill };
}

// 🔏 Private Functions

/**
 * The caret a group row leads with: right when closed, down when open.
 */
function createRowCaret(collapsed: boolean): ReactNode {
  return createElement(collapsed ? ChevronRight : ChevronDown, {
    "aria-hidden": true,
    className: "mr-1 inline size-3.5 shrink-0 align-middle",
  });
}
