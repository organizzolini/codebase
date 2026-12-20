import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
  ObjectType,
  registerEnumType,
} from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import {
  EVENT_FILTER_ARGUMENT_DESCRIPTION,
  EVENT_GROUPING_ARGUMENT_DESCRIPTION,
  EVENT_PAGE_ARGUMENT_DESCRIPTION,
  EVENT_SELECT_ARGUMENT_DESCRIPTION,
  EVENT_SORT_ARGUMENT_DESCRIPTION,
} from "./events.constants";
import { EventFilterGroupInputEntity } from "./modules/filtering/modules/filterable/filterable.entities";
import {
  EventGroupKeyEntity,
  EventGroupLevelEntity,
} from "./modules/grouping/grouping.entities";
import { EventPageInputEntity } from "./modules/paging/paging.entities";
import { EventSelectionEntity } from "./modules/selecting/event-selection.entities";

// 🧬 Entities

/**
 * How many events of a group fall on one local day.
 */
@ObjectType("EventGroupDayCount")
export class EventGroupDayCountEntity {
  @Field(() => Int, {
    description: "How many of the group's events fall on the day.",
  })
  count!: number;

  @Field(() => String, {
    description: "The day, as YYYY-MM-DD in the events' own zone.",
  })
  day!: string;
}

// 📥 Inputs

/**
 * The levels to read each event's group keys for, and the one more level the
 * events are colored by.
 */
@InputType("EventGroupingInput")
export class EventGroupingEntity {
  @Field(() => EventGroupLevelEntity, {
    description:
      "One more level, read like a grouping level and returned after them, for the field the events are colored by; it does not count toward the three levels.",
    nullable: true,
  })
  colorBy?: EventGroupLevelEntity | null;

  @Field(() => [EventGroupLevelEntity], {
    description:
      "Up to three levels, outermost first, by tag root or by year, month, week, day, weekday, hour or duration.",
    nullable: true,
  })
  levels?: EventGroupLevelEntity[] | null;
}

/**
 * What a group of the tree a grouping makes says of itself, which a group of a page extends.
 */
@ObjectType({ isAbstract: true })
export class EventGroupNodeEntity {
  @Field(() => [Int], {
    description:
      "How many distinct values the group shows in each column the query named, in that order; absent when none were named.",
    nullable: true,
  })
  columnCounts?: null | number[];

  @Field(() => Int, {
    description: "How many distinct events the group holds.",
  })
  count!: number;

  @Field(() => [EventGroupDayCountEntity], {
    description:
      "How many of the group's events fall on each local day, days ascending; absent unless the query asked for days.",
    nullable: true,
  })
  dayCounts?: EventGroupDayCountEntity[] | null;

  @Field(() => Boolean, {
    description:
      "Whether the group has children, even where its child page is left out.",
  })
  hasChildren!: boolean;

  @Field(() => ID, {
    description:
      "Unique in the tree: the ids of the ancestors and the group's own key, which a client's own tree builds the same way.",
  })
  id!: string;

  @Field(() => String, {
    description:
      "The group's own key: a tag's id or a derived value; null for the events with no value at its level.",
    nullable: true,
  })
  key!: null | string;

  @Field(() => String, {
    description: "The group's name: a tag's own, the key, or No <field>.",
  })
  label!: string;

  @Field(() => Int, {
    description: "The group's depth in the tree: 0 for the top level.",
  })
  level!: number;
}

/** Which way a sort level orders. */
export const SortDirection = {
  ASC: "asc",
  DESC: "desc",
} as const;

/** One direction of {@link SortDirection}. */
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

registerEnumType(SortDirection, {
  description: "Which way a sort level orders.",
  name: "SortDirection",
});

/** What a sort level orders by: a tag, or a metric by its slug. */
export const SortKey = {
  METRIC: "metric",
  TAG: "tag",
} as const;

/** One key of {@link SortKey}. */
export type SortKey = (typeof SortKey)[keyof typeof SortKey];

registerEnumType(SortKey, {
  description: "What a sort level orders by.",
  name: "SortKey",
});

/**
 * A node of the tag tree attached to an event.
 */
@ObjectType("CalendarEventTag")
export class CalendarEventTagEntity {
  @Field(() => Int, {
    description: "How many ancestors the tag has, so a root is 0.",
  })
  depth!: number;

  @Field(() => ID)
  id!: string;

  @Field(() => String, { description: "The tag's own label." })
  name!: string;

  @Field(() => String, {
    description: "Every name from the root down to this tag, joined by ' / '.",
  })
  path!: string;

  @Field(() => String, {
    description: "The tag's name as a slug, unique among its siblings.",
  })
  slug!: string;
}

/**
 * One astronomical event as the calendar shows it. `start` and `end` are
 * equal for an instant.
 */
@ObjectType("CalendarEvent")
export class CalendarEventEntity {
  @Field(() => Int, {
    description:
      "Whole minutes from start to end, 0 for an instant; null when the selection leaves out the duration column.",
    nullable: true,
  })
  durationMinutes!: null | number;

  @Field(() => Date, { description: "When the event ends, as an instant." })
  end!: Date | string;

  @Field(() => [[EventGroupKeyEntity]], {
    description:
      "The groups the event falls in, one list per level of the query's grouping, then one for its color level when it has one: several for an event with several tags in a dimension, none for one with no key there. Empty when the query asked for neither.",
  })
  groups!: EventGroupKeyEntity[][];

  @Field(() => ID)
  id!: string;

  @Field(() => String, {
    description:
      "What the event is, such as Mars Retrograde; null when the selection leaves out the name column.",
    nullable: true,
  })
  name!: null | string;

  @Field(() => String, { description: "A sentence or so of detail about it." })
  note!: string;

  @Field(() => Date, { description: "When the event starts, as an instant." })
  start!: Date | string;

  @Field(() => String, {
    description:
      "The calendar day the event starts on in its own zone, as YYYY-MM-DD.",
  })
  startLocalDay!: string;

  @Field(() => Int, {
    description: "The hour from 0 to 23 the event starts in in its own zone.",
  })
  startLocalHour!: number;

  @Field(() => [CalendarEventTagEntity], {
    description:
      "The tags the event was given, in path order, those the selection keeps.",
  })
  tags!: CalendarEventTagEntity[];

  @Field(() => String, {
    description: "The observer's IANA time zone.",
  })
  timezone!: string;
}

/**
 * One level of a sort: what to order by and which way.
 */
@InputType("EventSortLevelInput")
export class EventSortLevelEntity {
  @Field(() => String, {
    description:
      "For the metric key, the slug of what to order by: name, count, duration, start or end. Other metrics are rejected on events and groups for now.",
    nullable: true,
  })
  metric?: null | string;

  @Field(() => SortDirection, {
    description: "Which way to order, asc or desc; defaults to asc.",
    nullable: true,
  })
  sortDirection?: null | SortDirection;

  @Field(() => SortKey, {
    description:
      "What to order by: tag or metric. A tag sort with no tag orders groups by their own tag order. Events are ordered by name, start, end, duration and tag; groups by every one of those and count too. Group names are the headings the web shows.",
  })
  sortKey!: SortKey;

  @Field(() => String, {
    description:
      "For the tag key, tag:<root tag id> or the id of the tag whose children's order ranks the events; it must be sortable. Left out, groups are ordered by their own tag order.",
    nullable: true,
  })
  tag?: null | string;
}

/**
 * What the events and eventGroupPages queries read: the filter, with its date
 * facet, then the grouping, sort and selection that shape the events.
 */
@ArgumentsType()
export class EventsArguments {
  @Field(() => EventFilterGroupInputEntity, {
    description: EVENT_FILTER_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  filter?: EventFilterGroupInputEntity | null;

  @Field(() => EventGroupingEntity, {
    description: EVENT_GROUPING_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  grouping?: EventGroupingEntity | null;

  @Field(() => EventSelectionEntity, {
    description: EVENT_SELECT_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  select?: EventSelectionEntity | null;

  @Field(() => [EventSortLevelEntity], {
    description: EVENT_SORT_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  sort?: EventSortLevelEntity[] | null;
}

/**
 * What the eventPage query reads: the events arguments, then the page.
 */
@ArgumentsType()
export class EventPageArguments extends EventsArguments {
  @Field(() => EventPageInputEntity, {
    description: EVENT_PAGE_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  page?: EventPageInputEntity | null;
}

// 📥 Arguments

/**
 * One page of the list: its rows, with the counts of the whole.
 */
@ObjectType("EventPage", {
  description:
    "One page of the list. Its rows are groups when grouped and events otherwise, and its nodes are the events of those rows.",
})
export class EventPageEntity extends Numbered(CalendarEventEntity) {}

/**
 * The span the whole dataset covers and the zone its events were computed
 * in.
 */
@ObjectType("EventsDataset")
export class EventsDatasetEntity {
  @Field(() => Int, { description: "How many events the dataset holds." })
  count!: number;

  @Field(() => Date, {
    description: "The end of the latest event, as an instant.",
  })
  end!: Date | string;

  @Field(() => Date, {
    description: "The start of the earliest event, as an instant.",
  })
  start!: Date | string;

  @Field(() => String, {
    description:
      "The IANA zone most events were computed in, for rendering local time.",
  })
  timezone!: string;
}
