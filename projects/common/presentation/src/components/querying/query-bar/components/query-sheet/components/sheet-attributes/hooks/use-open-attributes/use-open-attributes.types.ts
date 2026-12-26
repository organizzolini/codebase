import type { RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** What is open and scrolled, and how to reach an attribute. */
export interface UseOpenAttributesResult {
  /** Scrolls to a root or attribute by its path, opening the attribute. */
  goTo: (path: readonly string[]) => void;
  /** The attributes open, by path joined with "-". */
  opened: ReadonlySet<string>;
  scroller: ReferenceObject<HTMLDivElement | null>;
  toggle: (path: readonly string[], slug: string) => void;
}
