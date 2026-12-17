import type { DateRange } from "../../../events/modules/filtering/filtering.types";
import type { CatalogMetric, MetricCatalog } from "../measures/measures.types";
import type { FACTS_FIELDS } from "./facts.constants";

// 🏷️ Types

/** A calendar field the facts can group by: the local day of an event's start rolled up. */
export type FactsField = (typeof FACTS_FIELDS)[number];

/** The values of the metrics over one group of days. */
export interface FactsGroup {
  /** The group's key as text, such as `2026-03` for a month. */
  key: string;
  values: (null | number)[];
}

/** The whole set's values and, when grouped, each group's. */
export interface FactsMeasured {
  groups: FactsGroup[];
  total: (null | number)[];
}

/** The union of parts a query reads, with its names and parameters. */
export interface FactsPlan {
  names: ReadonlyMap<string, string>;
  parameters: Record<string, unknown>;
  union: string;
}

/** What the facts measure: the metrics over whole days, optionally grouped by one calendar field. */
export interface FactsQuery {
  catalog: MetricCatalog;
  dates: DateRange;
  /** The calendar field to group by; none measures the whole set. */
  field: FactsField | null;
  metrics: readonly CatalogMetric[];
}

/** A raw row of a measuring statement: one value a metric, `v0` on, and the key. */
export type FactsRow = Record<string, null | number | string>;
