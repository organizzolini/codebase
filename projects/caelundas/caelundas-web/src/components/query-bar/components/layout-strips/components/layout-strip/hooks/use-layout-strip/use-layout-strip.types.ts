import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/**
 * A branch of the layout menu, holding layouts.
 */
export interface UseLayoutGroup {
  description: string;
  icon: LucideIcon;
  label: string;
  layouts: readonly LayoutName[];
  value: string;
}

/**
 * The layout shown.
 */
export interface UseLayoutStripProperties {
  layout: LayoutName;
}

/**
 * The Layout strip's model.
 */
export type UseLayoutStripResult = QueryStripModel;
