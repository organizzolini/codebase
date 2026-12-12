import type { QueryStripModel } from "../../../components/controls/query-strip/query-strip.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../layouts/use-layout-parameters/layout-names.types";
import type { LucideIcon } from "lucide-react";

// 🏷️ Types

/**
 * A branch of the layout menu, holding layouts or the timeline's scales.
 */
export interface UseLayoutGroup {
  description: string;
  icon: LucideIcon;
  label: string;
  layouts?: readonly LayoutName[];
  scales?: readonly TimelineScale[];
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
