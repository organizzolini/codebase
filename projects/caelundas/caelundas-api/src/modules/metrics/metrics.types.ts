import type { EventFilterGroup } from "../filtering/filtering.types";
import type { EventGroupLevelEntity } from "../grouping/event-group-level.entities";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { TagIndex } from "../tags/tags.types";
import type { MetricsInputEntity } from "./modules/inputs/metrics-input.entities";
import type { MetricsResultEntity } from "./modules/results/metrics-result.entities";
import type { MetricGroupNode } from "./modules/tree/metrics-tree.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** The metrics of the whole set and of each group of the grouping. */
export type MeasuredMetrics = GraphQLData<MetricsResultEntity> & {
  groups: MetricGroupNode[];
};

/** What a metrics query measures, its filter and grouping already cleaned. */
export interface MetricsQuery {
  compareToPrevious: boolean;
  filter: EventFilterGroup | null;
  grouping: readonly EventGroupLevel[];
  index: TagIndex;
  metrics: readonly string[];
  tagRoot: null | string;
}

/** The metrics query's input, with the levels the group pages group by. */
export type MetricsRequest = GraphQLData<MetricsInputEntity> & {
  grouping?: GraphQLData<EventGroupLevelEntity>[] | null;
};
