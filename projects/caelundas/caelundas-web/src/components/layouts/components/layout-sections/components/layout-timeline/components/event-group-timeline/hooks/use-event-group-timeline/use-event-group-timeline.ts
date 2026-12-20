import { ChevronDown, ChevronRight } from "lucide-react";
import { createElement, useCallback } from "react";

import { useNameTint } from "../../../../../../../../hooks/use-name-tint/use-name-tint";
import { GROUP_TINT_PERCENT } from "../../../../../../../../hooks/use-name-tint/use-name-tint.constants";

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
  const createRowCaret = useCallback(
    (collapsed: boolean): ReactNode =>
      createElement(collapsed ? ChevronRight : ChevronDown, {
        "aria-hidden": true,
        className: "mr-1 inline size-3.5 shrink-0 align-middle",
      }),
    [],
  );

  const getRowPill = useCallback(
    (
      fallback: boolean,
      color?: string,
    ): { className: string; style: CSSProperties | undefined } => ({
      className: fallback ? "text-muted-foreground truncate" : "truncate",
      style: getNameTint(color ?? null, GROUP_TINT_PERCENT),
    }),
    [getNameTint],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createRowCaret, getRowPill };
}
