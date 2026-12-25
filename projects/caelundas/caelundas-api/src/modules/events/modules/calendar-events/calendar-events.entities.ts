import {
  ArgsType as ArgumentsType,
  Field,
  InputType,
  ObjectType,
} from "@nestjs/graphql";

import {
  Numbered,
  NumberedPageInput,
  SortLevelInput,
} from "@codebase/interface";

import { EventFilterCombinator } from "../../../filtering/event-filter-combinator.entities";
import { FilterOperator } from "../../../filtering/event-filter-rule.entities";
import { MetricValueEntity } from "../../../metrics/metrics.entities";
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
      "Optional rule field: a calendar field, time period, or attribute key without prefix.",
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
    description:
      "Rule operands such as attribute keys, time keys, dates, or text.",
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

  @Field(() => [String], {
    description: CALENDAR_EVENTS_SELECTION_DESCRIPTION,
    nullable: true,
  })
  selection?: null | string[];

  @Field(() => [SortLevelInput], {
    description: CALENDAR_EVENTS_SORTING_DESCRIPTION,
    nullable: true,
  })
  sorting?: null | SortLevelInput[];
}

// 🧬 Entities

/**
 * A group's key at one grouping level.
 */
@ObjectType("CalendarGroupLevel", {
  description: "A group's key and label at one grouping level.",
})
export class CalendarGroupLevelEntity {
  @Field(() => String, {
    description:
      "The level's attribute or time key; null for the Other group of unmatched events.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The level's display label, or Other for unmatched events.",
  })
  label!: string;
}

/**
 * One group returned by calendarEvents, with its measured values.
 */
@ObjectType("CalendarGroup", {
  description:
    "One combination of a key per grouping level, with its measured values.",
})
export class CalendarGroupEntity {
  @Field(() => [CalendarGroupLevelEntity], {
    description:
      "A key and label per grouping level, in order; empty for the whole filtered set.",
  })
  levels!: CalendarGroupLevelEntity[];

  @Field(() => [MetricValueEntity], {
    description:
      "A value per selected name, in order: a metric's value, or a column's or attribute's distinct count.",
  })
  values!: MetricValueEntity[];
}

/**
 * One page of calendar groups, with page counts.
 */
@ObjectType("CalendarGroupPage", {
  description: "One page of calendar groups.",
})
export class CalendarGroupPageEntity extends Numbered(CalendarGroupEntity) {}

/**
 * Answer of the calendarEvents query: New York's zone, and either a page of
 * groups or a page of events.
 */
@ObjectType("CalendarEventsResult", {
  description:
    "Filtered calendar events result: its time zone, and either a groupPage or an eventPage.",
})
export class CalendarEventsResultEntity {
  @Field(() => EventPageEntity, {
    description:
      "One page of filtered events when nothing is grouped or measured; else null.",
    nullable: true,
  })
  eventPage?: EventPageEntity | null;

  @Field(() => CalendarGroupPageEntity, {
    description:
      "One page of groups when grouped, or the whole set as one group when only metrics are selected.",
    nullable: true,
  })
  groupPage?: CalendarGroupPageEntity | null;

  @Field(() => String, {
    description:
      "The IANA time zone every answer is in: always America/New_York.",
  })
  timezone!: string;
}
