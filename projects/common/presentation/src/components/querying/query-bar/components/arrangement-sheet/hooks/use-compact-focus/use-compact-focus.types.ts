import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** Where the bar is drawn, and what hears each change it makes. */
export interface UseCompactFocusResult {
  bar: ReferenceObject<HTMLDivElement | null>;
  follow: (next: QueryState) => void;
}
