import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { CatalogMetric } from "../measures/measures.types";
import type { MetricGroupEntity } from "../results/metric-group.entities";
import type { MetricsRow } from "../rows/metrics-rows.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** A group in the making: both slots' values. */
export interface MetricsDraft {
  current: (null | number)[] | undefined;
  entity: GraphQLData<MetricGroupEntity>;
  parentId: string;
  previous: (null | number)[] | undefined;
}

/** What the tree is built from. */
export interface MetricsTreeSource {
  /** The child groups, each in its host group by `parentId`. */
  children: readonly MetricsRow[];
  compare: boolean;
  levels: readonly EventGroupLevel[];
  metrics: readonly CatalogMetric[];
  names: ReadonlyMap<string, string>;
  rows: readonly (readonly MetricsRow[])[];
  /** Keeps every group of a parent, not only the first it may hold. */
  uncapped?: boolean;
}
