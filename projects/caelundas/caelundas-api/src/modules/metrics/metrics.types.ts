import type { EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { TagIndex } from "../tags/tags.types";

// 🏷️ Types

/** What a metrics query measures, its filter and grouping already cleaned. */
export interface MetricsQuery {
  compareToPrevious: boolean;
  filter: EventFilterGroup | null;
  grouping: readonly EventGroupLevel[];
  index: TagIndex;
  metrics: readonly string[];
  tagRoot: null | string;
  /** Keeps every group of a parent, not only the first it may hold. */
  uncapped?: boolean;
}
