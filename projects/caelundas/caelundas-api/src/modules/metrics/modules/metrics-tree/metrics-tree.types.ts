import type { EventGroupLevel } from "../../../events/modules/grouping/grouping.types";
import type { MetricGroupEntity } from "../../metrics.entities";
import type { CatalogMetric } from "../measures/measures.types";
import type { MetricsRow } from "../metrics-rows/metrics-rows.types";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** One group of the tree, with its subgroups or previews in order. */
export type MetricGroupNode = GraphQLData<MetricGroupEntity> & {
  children: MetricGroupNode[];
};

/** A group in the making: both slots' values. */
export interface MetricsDraft {
  current: (null | number)[] | undefined;
  entity: MetricGroupNode;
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
  rows: readonly (readonly MetricsRow[])[];
}
