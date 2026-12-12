import type { MetricGroupEntity } from "../metrics/modules/results/metric-group.entities";
import type { Page } from "../paging/paging.types";
import type { EventSelection } from "../selecting/selecting.types";
import type { TagIndex } from "../tags/tags.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** What building the pages of one query reads, the same at every level. */
export interface GroupPagesContext {
  /** The columns whose distinct values each group counts; none when empty. */
  columns: readonly string[];
  /** Whether each group counts its events by day. */
  days: boolean;
  /** How many levels beneath a parent to open. */
  depth: number;
  index: TagIndex;
  /** The metric groups by id; null when no metrics are asked for. */
  metricGroups: null | ReadonlyMap<string, GraphQLData<MetricGroupEntity>>;
  /** The page every level but the requested one starts at, and its size. */
  page: Page;
  selection: EventSelection;
  /** The zone the column counts write times in. */
  timeZone: string;
}
