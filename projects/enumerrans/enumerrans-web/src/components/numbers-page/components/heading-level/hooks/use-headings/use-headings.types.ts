import type { LevelQuery } from "../../../../../../graphql/generated/operations";
import type { NavigationOptions } from "../../../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** One heading of a level, and how it opens. */
export interface HeadingEntry {
  heading: LevelQuery["level"]["headings"][number];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** The slugs of the headings down to this one. */
  path: readonly string[];
}

/** The level read, and how its changes are told. */
export interface UseHeadingsProperties {
  onChange: (next: QueryState, options?: NavigationOptions) => void;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: ((total: number) => void) | undefined;
  /** The slugs of the headings opened to reach this level. */
  path: readonly string[];
  value: QueryState;
}

/** What one level holds. */
export interface UseHeadingsResult {
  error: Error | undefined;
  /** None until the level has been read. */
  headings: readonly HeadingEntry[];
  /** Whether this page's read has yet to come. */
  isLoading: boolean;
  retry: () => void;
  total: number | undefined;
}
