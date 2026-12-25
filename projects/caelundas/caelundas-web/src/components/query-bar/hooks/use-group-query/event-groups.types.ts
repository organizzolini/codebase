import type {
  AttributeMenuFlag,
  CalendarEventRecord,
  EventFieldFragment,
  FacetValueFieldsFragment,
  PendingContents,
} from "../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Client attribute index: fields over values, with each value's field and labels.
 */
export interface AttributeIndex {
  fieldByValue: ReadonlyMap<string, string>;
  nodes: ReadonlyMap<string, AttributeIndexNode>;
}

/**
 * One attribute node: label, rank, and children.
 */
export interface AttributeIndexNode {
  children: readonly string[];
  key: string;
  label: string;
  rank: string;
}

/**
 * What a facet says of the attributes a level picks.
 */
export interface AttributeSummary {
  /**
   * The symbol of the attribute, or of the nearest attribute above all of them.
   */
  icon?: ReactNode;
  label: string;
  /**
   * The picked attributes' names, in tree order.
   */
  names: readonly string[];
}

/**
 * A time period a derived field reads.
 */
export type DerivedPeriodId =
  | "century"
  | "day"
  | "decade"
  | "hour"
  | "month"
  | "week"
  | "weekday"
  | "year";

/** An attribute as a menu option. */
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
 * A dimension events group by: an attribute field or derived time.
 */
export interface EventGroupField {
  /**
   * What the field groups by, in a sentence the field picker shows beneath
   * its name.
   */
  description: string;
  /**
   * The event field it is, or whose date group it is, which the menu nests it under.
   */
  eventField?: EventFieldFragment | undefined;
  /**
   * The field's lucide icon, drawn beside its name, when it has one.
   */
  icon?: ReactNode;
  /**
   * The attribute root's key, or a derived field's id.
   */
  id: string;
  /**
   * Whether the default grouping holds the field.
   */
  isDefault?: boolean;
  /**
   * Whether it reads an event's time or length, not attributes.
   */
  isDerived: boolean;
  label: string;
  /**
   * For a derived field, its name beneath its edge's row in the menu.
   */
  menuLabel?: string | undefined;
  /**
   * Whether each menu offers the field: an attribute field's flags, all on for a derived field.
   */
  menus: Readonly<Record<AttributeMenuFlag, boolean>>;
  /**
   * For an attribute field, its values as filter options; empty for a derived field.
   */
  options: readonly EventFilterOption[];
  /**
   * For a date group, its period, such as `decade`.
   */
  period?: string | undefined;
  /**
   * For an attribute field, the menu heading it sits beneath.
   */
  section?: null | string;
  /**
   * For an attribute field, its values in rank order; empty for a derived field.
   */
  values: readonly FacetValueFieldsFragment[];
}

/**
 * One group of events at a level, with its child groups.
 */
export interface EventGroupNode {
  children: EventGroupNode[];
  /**
   * Its attribute's color, else the one most of its events share.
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
   * What sorts the group among its siblings: its attribute's place in the tree, or its derived value.
   */
  rank?: string;
}
