import { ArgsType as ArgumentsType, Field, InputType } from "@nestjs/graphql";

import { NumberedPageInput } from "@codebase/interface";

import { EventFilterCombinator } from "../../../filtering/modules/filterable/event-filter-combinator.entities";
import { FilterOperator } from "../../../filtering/modules/filterable/event-filter-rule.entities";
import { SortDirection, SortKey } from "../../events.entities";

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
 * One requested column, tag, or metric in a query's selection.
 */
@InputType("SelectionItemInput", {
  description:
    "Selects exactly one event column, tag key, or catalog metric slug.",
})
export class SelectionItemInputEntity {
  @Field(() => String, {
    description: "Event column to select: name, start, end, or duration.",
    nullable: true,
  })
  column?: null | string;

  @Field(() => String, {
    description: "Catalog metric slug to measure.",
    nullable: true,
  })
  metric?: null | string;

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
