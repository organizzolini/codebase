import type { FacetValueFieldsFragment } from "../../../../../../graphql/generated/operations";
import type {
  CalendarEventRecord,
  EventGroupLevelInput,
  TagMenuFlag,
} from "../../../../../calendar-frame/events-api.types";
import type { PendingContents } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels.types";
import type { EventFilterOption } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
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

/**
 * A dimension events group by: a tag root or derived time.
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
   * The root's lucide icon, drawn beside its name, when it has one.
   */
  icon?: ReactNode;
  /**
   * `tag:` and the root's id for a tag root, or a derived field's id.
   */
  id: string;
  label: string;
  /**
   * For a tag root, the tag names at each depth below it, from depth 1; empty for a derived field.
   */
  levels: readonly (readonly string[])[];
  /**
   * For a derived field, its name beneath its edge's row in the menu.
   */
  menuLabel?: string;
  /**
   * Whether each menu offers the field: a tag root's flags, all on for a derived field.
   */
  menus: Readonly<Record<TagMenuFlag, boolean>>;
  /**
   * For a tag root, its tags that have tags beneath them, depth first; empty for a derived field.
   */
  nodes: readonly GroupNodeOption[];
  /**
   * For a tag root, its tags in filter tree order; empty for a derived field.
   */
  options: readonly EventFilterOption[];
  /**
   * For a tag root, every tag beneath it, depth first, as the API lists them; empty for a derived field.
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
   * The names from beneath the tag root down to the group's tag, for a tag
   * group; just its label otherwise.
   */
  path: readonly string[];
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
 * A tag with tags beneath it, which a grouping can split.
 */
export interface GroupNodeOption {
  count: number;
  /**
   * How far beneath its root the tag sits, so a root's children are 1.
   */
  depth: number;
  icon?: ReactNode;
  id: string;
  name: string;
  note?: string;
  /**
   * The id of the tag above, or null for a tag directly beneath the root.
   */
  parentId: null | string;
  /**
   * The names from beneath the root down to the tag, joined by " / ".
   */
  path: string;
}

/**
 * A grouping level within its field, with its tag above.
 */
export interface ResolvedGroupLevel {
  above: null | string | undefined;
  level: EventGroupLevelInput;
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

/**
 * Client tag hierarchy: direct children, ancestors, and display labels.
 */
export interface TagTree {
  ancestors: ReadonlyMap<string, ReadonlySet<string>>;
  nodes: ReadonlyMap<string, TagTreeNode>;
}

/**
 * One tag node: label, primary path, all paths, rank, and children.
 */
export interface TagTreeNode {
  children: readonly string[];
  key: string;
  label: string;
  path: string;
  paths: readonly string[];
  places: readonly TagTreePlace[];
  rank: string;
}

/**
 * One place a tag sits in the hierarchy, under its root.
 */
export interface TagTreePlace {
  depth: number;
  path: string;
  rank: string;
  root: string;
}
