import type { MetricCatalog } from "../../../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { GroupSortLevel } from "../../../sorting/sorting.types";
import type { EventsQueryGroup } from "../../events-query.types";

// 🏷️ Types

/** What the order of a read's groups compiles from. */
export interface GroupOrderOptions {
  catalog: MetricCatalog;
  /** The column of each measured value in `measured`. */
  columns: ReadonlyMap<string, string>;
  group: Pick<EventsQueryGroup, "isSpanned" | "level">;
  index: TagIndex;
  levels: readonly GroupSortLevel[];
}

/** A tag group's place in tree order, and its label's among the words. */
export interface TagPlace {
  key: string;
  own: number;
  word: number;
}
