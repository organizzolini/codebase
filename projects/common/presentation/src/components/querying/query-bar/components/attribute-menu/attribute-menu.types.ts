// 🏷️ Types

/** A root, attribute or value, shaped as every API returns it. */
export interface Attribute {
  count?: null | number | undefined;
  /** The sizes it is grouped by, each slug a level of its own. */
  groupingSteps?: null | readonly { name: string; slug: string }[] | undefined;
  icon?: null | string | undefined;
  isDisabled: boolean;
  isFilterable?: boolean | null | undefined;
  isFilteringRequired: boolean;
  isGroupable?: boolean | null | undefined;
  isGroupingRequired?: boolean | null | undefined;
  isMultivalued?: boolean | null | undefined;
  isSortable?: boolean | null | undefined;
  link?: null | string | undefined;
  name: string;
  note: string;
  /** The comparisons it accepts. */
  operators?: readonly string[] | undefined;
  /** Its place under each parent. */
  parents?: null | readonly { order: number; slug: string }[] | undefined;
  slug: string;
  valueType?:
    | "CATEGORY"
    | "DATE"
    | "DURATION"
    | "NUMBER"
    | "PERIOD"
    | "TEXT"
    | null
    | undefined;
}

/** What a tick or untick is over, and where. */
export interface AttributeChange extends AttributePick {
  targets: ReadonlySet<string>;
}

/** The attributes looked up once, for every row a menu draws. */
export interface AttributeIndex {
  attributes: ReadonlyMap<string, Attribute>;
  /** Each parent's children, in menu order. */
  children: ReadonlyMap<string, readonly Attribute[]>;
  /** What each box stands for; a slug missing here has no box. */
  covered: Readonly<
    Record<AttributeStrip, ReadonlyMap<string, readonly string[]>>
  >;
  roots: readonly Attribute[];
  /** The attribute each grouping step belongs to. */
  steps: ReadonlyMap<string, string>;
}

/** A ticked box's place: its root, then its attribute, then its value. */
export interface AttributePick {
  /** The filter being edited; none edits those that must all match. */
  either?: string | undefined;
  path: readonly string[];
}

/** A strip with an attribute menu. */
export type AttributeStrip = "filter" | "group" | "sort";

/** How a box is drawn. */
export type BoxState = "off" | "on" | "partial";
