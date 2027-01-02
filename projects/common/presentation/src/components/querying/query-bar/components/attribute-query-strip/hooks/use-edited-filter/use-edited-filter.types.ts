import type { QueryFilterRule } from "../../../../../query-link/components/query-language/query-language.types";
import type { EditedFilter } from "../../attribute-query-strip.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** The rules drawn. */
export interface UseEditedFilterOptions {
  rules: readonly QueryFilterRule[];
}

/** The open filter's place, and what opens another. */
export interface UseEditedFilterResult {
  editedAt: number;
  setEdited: (edited: EditedFilter | undefined) => void;
  /** Goes on the strip, whose opener takes the focus. */
  strip: ReferenceObject<HTMLDivElement | null>;
}
