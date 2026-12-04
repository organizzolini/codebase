import { ChevronDown, ChevronRight } from "lucide-react";
import { createElement } from "react";

import { GROUP_TINT_PERCENT } from "../../../components/calendar-display/calendar-table/calendar-table.constants";
import { getNameTint } from "../../../components/calendar-display/calendar-table/components/table-name-cell/table-name-cell.utilities";

import type { UseRowLabelPartsResult } from "./use-row-label-parts.types";

// 🧩 Hook

/**
 * The parts of a timeline row's label: its caret, and the class and tint of its name pill.
 */
export function useRowLabelParts(
  collapsed: boolean,
  fallback: boolean,
  color?: string,
): UseRowLabelPartsResult {
  // 🪝 Hooks

  // 🏗 Setup
  const caret = createElement(collapsed ? ChevronRight : ChevronDown, {
    "aria-hidden": true,
    className: "mr-1 inline size-3.5 shrink-0 align-middle",
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    caret,
    pillClassName: fallback ? "text-muted-foreground truncate" : "truncate",
    tint: getNameTint(color ?? null, GROUP_TINT_PERCENT),
  };
}
