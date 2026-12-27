import type { QueryState } from "../../../../query-bar.types";
import type { RefObject } from "react";

// 🏷️ Types

/** Where the bar is drawn, and what hears each change it makes. */
export interface UseCompactFocusResult {
  bar: RefObject<HTMLDivElement | null>;
  follow: (next: QueryState) => void;
}
