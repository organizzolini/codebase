import {
  ArgsType as ArgumentsType,
  Field,
  InputType,
  ObjectType,
} from "@nestjs/graphql";

import { Numbered, NumberedPageInput } from "@codebase/interface";

import { EventFilterCombinator } from "../../../filtering/event-filter-combinator.entities";
import { FilterOperator } from "../../../filtering/event-filter-rule.entities";
import { MetricValueEntity } from "../../../metrics/metrics.entities";
import { SortDirection, SortKey } from "../../events.entities";
import { EventPageEntity } from "../pagination/event-page.entities";

import {
  CALENDAR_EVENTS_FILTERING_DESCRIPTION,
  CALENDAR_EVENTS_GROUPING_DESCRIPTION,
  CALENDAR_EVENTS_PAGINATION_DESCRIPTION,
  CALENDAR_EVENTS_SELECTION_DESCRIPTION,
  CALENDAR_EVENTS_SORTING_DESCRIPTION,
} from "./calendar-events.constants";

// 📥 Inputs

/**
 * One item of a filter: either a rule or a nested group of items.
 */
@InputType("FilterItemInput", {
  description:
    "Either a filter rule (operator, optional field, values, negated) or a group (combinator, items, negated).",
})
export class FilterItemInputEntity {
  @Field(() => EventFilterCombinator, {
    description: "Group combinator joining items with AND or OR.",
    nullable: true,
  })
  combinator?: EventFilterCombinator | null;

  @Field(() => String, {
    description:
      "Optional rule field: a calendar field, time period, or tag key without prefix.",
    nullable: true,
  })
  field?: null | string;

  @Field(() => [FilterItemInputEntity], {
    description: "Child rules and groups when this item is a group.",
    nullable: true,
  })
  items?: FilterItemInputEntity[] | null;

  @Field(() => Boolean, {
    description: "Negates this rule or group when true.",
    nullable: true,
  })
  negated?: boolean | null;

  @Field(() => FilterOperator, {
    description: "Comparison operator when this item is a rule.",
    nullable: true,
  })
  operator?: FilterOperator | null;

  @Field(() => [String], {
    description: "Rule operands such as tag keys, time keys, dates, or text.",
    nullable: true,
  })
  values?: null | string[];
}

/**
 * Page number and size for paginating groups or events.
 */
@InputType("PaginationInput", {
  description:
    "One-based page number and page size from 1 to 1000 (default 100).",
})
export class PaginationInputEntity extends NumberedPageInput {}

/**
 * An inclusive run of local days, counted per group as events running through it.
 */
@InputType("EventSpanInput", {
  description: "An inclusive run of local days, first and last, as YYYY-MM-DD.",
})
export class EventSpanInputEntity {
  @Field(() => String, {
    description: "The first local day of the span, as YYYY-MM-DD.",
  })
  first!: string;

  @Field(() => String, {
    description: "The last local day of the span, as YYYY-MM-DD.",
  })
  last!: string;
}

/**
 * One requested column, tag, metric, or day span in a query's selection.
 */
@InputType("SelectionItemInput", {
  description:
    "Selects exactly one event column, tag key, catalog metric slug, day span, or days.",
})
export class SelectionItemInputEntity {
  @Field(() => String, {
    description: "Event column to select: name, start, end, or duration.",
    nullable: true,
  })
  column?: null | string;

  @Field(() => Boolean, {
    description:
      "Counts each group's events on every local day of the date filter they touch.",
    nullable: true,
  })
  days?: boolean | null;

  @Field(() => String, {
    description: "Catalog metric slug to measure.",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => EventSpanInputEntity, {
    description:
      "Counts each group's events that run through the span, one value per span asked.",
    nullable: true,
  })
  span?: EventSpanInputEntity | null;

  @Field(() => String, {
    description: "Selectable tag key without prefix.",
    nullable: true,
  })
  tag?: null | string;
}

/**
 * One sort level ordering events or first-level groups.
 */
@InputType("SortLevelInput", {
  description:
    "One sort level by tag or metric, with optional ascending or descending direction.",
})
export class SortLevelInputEntity {
  @Field(() => String, {
    description:
      "Metric slug to sort by when sortKey is METRIC (reserved or catalog slug).",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => SortDirection, {
    description: "Sort direction, ASC or DESC; defaults to ASC.",
    nullable: true,
  })
  sortDirection?: null | SortDirection;

  @Field(() => SortKey, {
    description: "Whether this level orders by TAG or METRIC.",
  })
  sortKey!: SortKey;

  @Field(() => String, {
    description:
      "Tag key without prefix when sortKey is TAG; omit for group tag order.",
    nullable: true,
  })
  tag?: null | string;
}

// 📥 Arguments

/**
 * Arguments accepted by the calendarEvents query.
 */
@ArgumentsType()
export class CalendarEventsArguments {
  @Field(() => [FilterItemInputEntity], {
    description: CALENDAR_EVENTS_FILTERING_DESCRIPTION,
    nullable: true,
  })
  filtering?: FilterItemInputEntity[] | null;

  @Field(() => [[String]], {
    description: CALENDAR_EVENTS_GROUPING_DESCRIPTION,
    nullable: true,
  })
  grouping?: null | string[][];

  @Field(() => PaginationInputEntity, {
    description: CALENDAR_EVENTS_PAGINATION_DESCRIPTION,
    nullable: true,
  })
  pagination?: null | PaginationInputEntity;

  @Field(() => [SelectionItemInputEntity], {
    description: CALENDAR_EVENTS_SELECTION_DESCRIPTION,
    nullable: true,
  })
  selection?: null | SelectionItemInputEntity[];

  @Field(() => [SortLevelInputEntity], {
    description: CALENDAR_EVENTS_SORTING_DESCRIPTION,
    nullable: true,
  })
  sorting?: null | SortLevelInputEntity[];
}

// 🧬 Entities

/**
 * One first-level group returned by calendarEvents, with its measured values.
 */
@ObjectType("CalendarGroup", {
  description:
    "One first-level group of calendar events, carrying its key, label and measured values.",
})
export class CalendarGroupEntity {
  @Field(() => String, {
    description:
      "The group's tag or time key; null for the Other group of unmatched events.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The group's display label, or Other for unmatched events.",
  })
  label!: string;

  @Field(() => [MetricValueEntity], {
    description:
      "Selected metric values over the group's events, followed by selected column and tag distinct counts, span counts and day counts.",
  })
  values!: MetricValueEntity[];
}

/**
 * One page of first-level calendar groups, with page counts.
 */
@ObjectType("CalendarGroupPage", {
  description: "One page of first-level calendar groups.",
})
export class CalendarGroupPageEntity extends Numbered(CalendarGroupEntity) {}

/**
 * Answer of the calendarEvents query: dataset zone, whole-set metric values,
 * and either a page of first-level groups or a page of events.
 */
@ObjectType("CalendarEventsResult", {
  description:
    "Filtered calendar events result: dataset timezone, whole-set metric values, and either a groupPage or an eventPage.",
})
export class CalendarEventsResultEntity {
  @Field(() => EventPageEntity, {
    description:
      "One page of filtered events when grouping is empty; null when grouped.",
    nullable: true,
  })
  eventPage?: EventPageEntity | null;

  @Field(() => CalendarGroupPageEntity, {
    description:
      "One page of first-level groups when grouping is non-empty; null when ungrouped.",
    nullable: true,
  })
  groupPage?: CalendarGroupPageEntity | null;

  @Field(() => String, {
    description:
      "The dataset's IANA time zone, or UTC when the dataset holds no events.",
  })
  timezone!: string;

  @Field(() => [MetricValueEntity], {
    description:
      "Selected metric values over the whole filtered set, in requested order.",
  })
  values!: MetricValueEntity[];
}
