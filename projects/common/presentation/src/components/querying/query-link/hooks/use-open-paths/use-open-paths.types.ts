import type { QueryNavigationOptions } from "../../../query-bar/query-bar.types";
import type { QueryState } from "../../components/query-language/query-language.types";

// 🏷️ Types

/** Why not every heading asked for is open. */
export interface OpenNotice {
  /** Differs for every refusal, so that repeated words are announced. */
  key: number;
  text: string;
}

/** A refusal, and the open headings it left. */
export interface Refusal {
  notice: OpenNotice;
  open: string;
}

/** What the hook opens headings of. */
export interface UseOpenPathsProperties {
  /** Drawn headings' path keys, by their facet's path key. */
  drawn: ReadonlyMap<string, readonly string[]>;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

/** Changes that keep the open headings within the link. */
export interface UseOpenPathsResult {
  changeQuery: (next: QueryState, options?: QueryNavigationOptions) => void;
  collapseAll: (level: number) => void;
  expandAll: (level: number) => void;
  /** The last refusal, while the headings it left open stay so. */
  notice: OpenNotice | undefined;
}
