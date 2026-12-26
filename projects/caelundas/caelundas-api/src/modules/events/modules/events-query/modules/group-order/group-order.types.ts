import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventGroupLevel } from "../../../grouping/grouping.types";
import type { OrderKey, SortLevel } from "../../../sorting/sorting.types";

// 🏷️ Types

/** An attribute group's places in tree and label order. */
export interface AttributePlace {
  key: string;
  own: number;
  word: number;
}

/** The order of a read's groups. */
export interface GroupOrder {
  keys: readonly OrderKey[];
  /** Columns the keys read beside the groups' own. */
  labelled: readonly string[];
}

/** What the order of a read's groups compiles from. */
export interface GroupOrderOptions {
  grouping: readonly EventGroupLevel[];
  index: AttributeIndex;
  /** Each sort attribute's column of the group's least place. */
  places: ReadonlyMap<string, string>;
  sort: readonly SortLevel[];
}

/** A level's placed attribute groups, and every word a label starts with. */
export interface LevelHeadings {
  attributes: readonly AttributePlace[];
  /** Each month's number and name. */
  months: readonly (readonly [number, string])[];
  words: ReadonlyMap<string, number>;
}
