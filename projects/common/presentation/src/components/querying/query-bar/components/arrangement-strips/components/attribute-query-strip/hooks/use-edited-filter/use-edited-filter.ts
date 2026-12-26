import { useEffect, useRef as useReference, useState } from "react";

import { toEditedAt } from "../../attribute-query-strip.utilities";

import type { EditedFilter } from "../../attribute-query-strip.types";
import type {
  UseEditedFilterOptions,
  UseEditedFilterResult,
} from "./use-edited-filter.types";

// 🧩 Hook

/**
 * Keeps which filter's values are open, closing them as their last one goes.
 */
export function useEditedFilter(
  options: Readonly<UseEditedFilterOptions>,
): UseEditedFilterResult {
  const { rules } = options;

  // 🪝 Hooks
  const [edited, setEdited] = useState<EditedFilter>();
  const strip = useReference<HTMLDivElement>(null);

  // 🏗 Setup
  const editedAt = edited === undefined ? -1 : toEditedAt(rules, edited);
  const isGone = edited !== undefined && editedAt === -1;

  // 💪 Handlers

  // ♻️ Lifecycle
  // Clearing a filter's last value takes its menu away with its facet.
  useEffect(() => {
    if (!isGone) return;

    setEdited(undefined);
    strip.current
      ?.querySelector<HTMLElement>("[data-strip-trigger] button")
      ?.focus();
  }, [isGone]);

  // 🎁 Result
  return { editedAt, setEdited, strip };
}
