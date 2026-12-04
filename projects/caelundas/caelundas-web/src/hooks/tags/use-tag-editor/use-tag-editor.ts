import { useMemo } from "react";

import type { TagTreeRow } from "../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { UseTagEditorResult } from "./use-tag-editor.types";

// 🧩 Hook

/**
 * Describes a tag row's handle, pick count and other parents.
 */
export function useTagEditor(): UseTagEditorResult {
  // 🪝 Hooks
  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Whether a row shows how many tags beneath it are picked. */
    const showsPickCount = (row: TagTreeRow): boolean => {
      return row.hasChildren && !row.isExpanded && row.selectedBelow > 0;
    };
    /** What a row's handle does. */
    const describeHandle = (row: TagTreeRow): string => {
      return `${row.isExpanded ? "Collapse" : "Expand"} ${row.name}`;
    };
    return { describeHandle, showsPickCount };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
