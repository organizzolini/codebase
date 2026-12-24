import type { FacetValueFieldsFragment } from "../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  PendingContents,
  TagMenuFlag,
} from "../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * A period a During group covers, the only periods a span has.
 */
export type CoveredPeriod = "day" | "month" | "week" | "year";

/**
 * An event time a derived field reads: start, end or covered span.
 */
export type DerivedEdge = "during" | "end" | "start";

/**
 * A derived field: a period of an event's start, end or span.
 */
export interface DerivedGroupDefinition {
  description: string;
  edge: DerivedEdge;
  icon: string;
  /**
   * The period's id, prefixed `during-` or `end-`; bare for the start.
   */
  id: string;
  /**
   * The edge and period, as a facet names it.
   */
  label: string;
  period: DerivedPeriodId;
  /**
   * The period alone, as the menu names it beneath its edge.
   */
  periodLabel: string;
}

/**
 * A time period a derived field reads.
 */
export type DerivedPeriodId =
  | "day"
  | "hour"
  | "month"
  | "week"
  | "weekday"
  | "year";

/** A tag as a menu option. */
export interface EventFilterOption {
  data?: unknown;
  description?: string;
  disabled?: boolean;
  icon?: ReactNode;
  keywords?: string[];
  label: string;
  value: string;
}

/**
 * A dimension events group by: a tag field or derived time.
 */
export interface EventGroupField {
  /**
   * What the field groups by, in a sentence the field picker shows beneath
   * its name.
   */
  description: string;
  /**
   * For a derived field, the event time it reads, which the menu nests it under.
   */
  edge?: DerivedEdge;
  /**
   * The field's lucide icon, drawn beside its name, when it has one.
   */
  icon?: ReactNode;
  /**
   * The tag root's key, or a derived field's id.
   */
  id: string;
  /**
   * Whether the default grouping holds the field.
   */
  isDefault?: boolean;
  /**
   * Whether it reads an event's time or length, not tags.
   */
  isDerived: boolean;
  label: string;
  /**
   * For a derived field, its name beneath its edge's row in the menu.
   */
  menuLabel?: string;
  /**
   * Whether each menu offers the field: a tag field's flags, all on for a derived field.
   */
  menus: Readonly<Record<TagMenuFlag, boolean>>;
  /**
   * For a tag field, its values as filter options; empty for a derived field.
   */
  options: readonly EventFilterOption[];
  /**
   * For a tag field, the menu heading it sits beneath.
   */
  section?: null | string;
  /**
   * For a tag field, its values in rank order; empty for a derived field.
   */
  values: readonly FacetValueFieldsFragment[];
}

/**
 * One group of events at a level, with its child groups.
 */
export interface EventGroupNode {
  children: EventGroupNode[];
  /**
   * Its tag's color, else the one most of its events share.
   */
  color?: string | undefined;
  /**
   * How many distinct events the group holds, however many of its own
   * groups each of them also falls in.
   */
  count: number;
  /**
   * Every event in the group, each once, earliest first.
   */
  events: CalendarEventRecord[];
  /**
   * Unique among every group of the tree: the keys of its ancestors and its
   * own, joined.
   */
  id: string;
  /**
   * The group's own key, or null for the events with no value at its level.
   */
  key: null | string;
  label: string;
  level: number;
  /**
   * What an open group still awaits, drawn as placeholders.
   */
  pending?: PendingContents;
  /**
   * What sorts the group among its siblings: its tag's place in the tree, or its derived value.
   */
  rank?: string;
}

/**
 * Client tag index: fields over values, with each value's field and labels.
 */
export interface TagIndex {
  fieldByValue: ReadonlyMap<string, string>;
  nodes: ReadonlyMap<string, TagIndexNode>;
}

/**
 * One tag node: label, rank, and children.
 */
export interface TagIndexNode {
  children: readonly string[];
  key: string;
  label: string;
  rank: string;
}

/**
 * What a facet says of the tags a level picks.
 */
export interface TagSummary {
  /**
   * The symbol of the tag, or of the nearest tag above all of them.
   */
  icon?: ReactNode;
  label: string;
  /**
   * The picked tags' names, in tree order.
   */
  names: readonly string[];
}
