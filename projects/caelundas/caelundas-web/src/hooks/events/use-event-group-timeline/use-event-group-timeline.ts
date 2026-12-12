import { ChevronDown, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { GROUP_TINT_PERCENT } from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { useNameTint } from "../use-name-tint/use-name-tint";

import type { UseEventGroupTimelineResult } from "./use-event-group-timeline.types";
import type { CSSProperties, ReactNode } from "react";

// 🧩 Hook

/**
 * Gives the row label functions.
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
