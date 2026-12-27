import { useEffect, useRef as useReference, useState } from "react";

import { useAttributeStrip } from "../use-attribute-strip/use-attribute-strip";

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
  const { toEditedAt } = useAttributeStrip();
  const [edited, setEdited] = useState<EditedFilter>();
  const strip = useReference<HTMLDivElement>(null);
  /** The open filter once its rule has been drawn. */
  const drawn = useReference<EditedFilter | null | undefined>(null);
  /** The filter awaited, and the rules it was first awaited over. */
  const awaited = useReference<{ edited: EditedFilter; held: string }>(null);

  // 🏗 Setup
  const editedAt = edited === undefined ? -1 : toEditedAt(rules, edited);

  // By content: a page may pass the same rules anew.
  const held = JSON.stringify(rules);

  // 💪 Handlers

  // ♻️ Lifecycle
  // Clearing a filter's last value takes its menu away with its facet.
  useEffect(() => {
    if (editedAt !== -1) {
      drawn.current = edited;

      return;
    }
    if (edited === undefined) return;

    // A page may apply a change later, so a new "or" is awaited, not gone,
    // until the rules change without it: a page may never apply it.
    if (drawn.current !== edited) {
      if (awaited.current?.edited !== edited) {
        awaited.current = { edited, held };
      } else if (awaited.current.held !== held) {
        setEdited(undefined);
      }

      return;
    }

    setEdited(undefined);
    strip.current
      ?.querySelector<HTMLElement>("[data-strip-trigger] button")
      ?.focus();
  }, [edited, editedAt, held]);

  // 🎁 Result
  return { editedAt, setEdited, strip };
}
