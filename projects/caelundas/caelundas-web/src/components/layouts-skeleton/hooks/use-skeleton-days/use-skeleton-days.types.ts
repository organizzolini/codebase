import type { LayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { SkeletonDays } from "../../layouts-skeleton.types";
import type { QueryFilterRule } from "@codebase/presentation";

// 🏷️ Types

/**
 * What names the days: the link's rules and its layout.
 */
export interface UseSkeletonDaysOptions {
  /**
   * Whether the reader's day is known: not in the build's shell.
   */
  isHydrated: boolean;
  layout: LayoutName;
  rules: readonly QueryFilterRule[] | undefined;
}

/**
 * The days the skeleton writes.
 */
export type UseSkeletonDaysResult = SkeletonDays;
