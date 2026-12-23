import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { OrderKey, SortLevel } from "../../../sorting/sorting.types";

// 🏷️ Types

/** The order of a read's groups. */
export interface GroupOrder {
  keys: readonly OrderKey[];
  /** Columns the keys read beside the groups' own. */
  labelled: readonly string[];
}

/** What the order of a read's groups compiles from. */
export interface GroupOrderOptions {
  grouping: readonly EventGroupLevel[];
  index: TagIndex;
  /** Each sort tag's column of the group's least place. */
  places: ReadonlyMap<string, string>;
  sort: readonly SortLevel[];
}

/** A level's tag groups, placed, and every word a label can begin with. */
export interface LevelHeadings {
  /** Each month's number and name. */
  months: readonly (readonly [number, string])[];
  tags: readonly TagPlace[];
  words: ReadonlyMap<string, number>;
}

/** A tag group's places in tree and label order. */
export interface TagPlace {
  key: string;
  own: number;
  word: number;
}
