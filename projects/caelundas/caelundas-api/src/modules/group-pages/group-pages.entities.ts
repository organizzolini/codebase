import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
  ObjectType,
} from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import {
  EventGroupNodeEntity,
  EventPageArguments,
} from "../events/events.entities";
import { EventPageEntity } from "../events/modules/paging/event-page.entities";
import {
  MetricGroupEntity,
  MetricValueEntity,
} from "../metrics/metrics.entities";

import {
  DEFAULT_GROUP_DEPTH,
  GROUP_DEPTH_ARGUMENT_DESCRIPTION,
  GROUP_EXTRAS_ARGUMENT_DESCRIPTION,
  GROUP_PARENTS_ARGUMENT_DESCRIPTION,
} from "./group-pages.constants";

// 📥 Inputs

/**
 * What each group of a page counts beyond its events.
 */
@InputType("EventGroupExtrasInput")
export class EventGroupExtrasInputEntity {
  @Field(() => [String], {
    description:
      "The table's column ids: a base column, a tag root or a tag. Each group counts the distinct values it shows in each, in this order.",
    nullable: true,
  })
  columns?: null | string[];

  @Field(() => Boolean, {
    description:
      "With metrics, also computes them over the days of equal length right before the date rule's, as each value's previous; a group only those days had is returned with no events.",
    nullable: true,
  })
  compareToPrevious?: boolean | null;

  @Field(() => Boolean, {
    description: "Counts each group's events on every local day they cover.",
    nullable: true,
  })
  days?: boolean | null;

  @Field(() => [String], {
    description:
      "The slugs of the metrics each group carries the values of, as the metricCatalog query lists them, with the child tags of a group the grouping does not split as previews.",
    nullable: true,
  })
  metrics?: null | string[];

  @Field(() => ID, {
    description:
      "Restricts the unique-tags metric to the tags beneath this tag, which itself is not counted.",
    nullable: true,
  })
  tagRoot?: null | string;
}

// 🧬 Entities

/**
 * One group of a page, closed or carrying its contents.
 */
@ObjectType("EventGroupPageNode", {
  description:
    "One group of a page. A closed one says only whether it has children: ask again with the group as a parent for its pages of them.",
})
export class EventGroupPageNodeEntity extends EventGroupNodeEntity {
  @Field(() => EventGroupPageNumberedEntity, {
    description:
      "The first page of the group's own groups, the next level; set while the query's depth reaches the group and it has children.",
    nullable: true,
  })
  childPage?: EventGroupPageNumberedEntity | null;

  @Field(() => EventPageEntity, {
    description:
      "The first page of the group's events, in the sort's order; set while the query's depth reaches the group and it has no children.",
    nullable: true,
  })
  eventPage?: EventPageEntity | null;

  @Field(() => [MetricGroupEntity], {
    description:
      "The child tags of the group, when the grouping does not split it, each with its values; set when extras asks for metrics.",
    nullable: true,
  })
  previews?: MetricGroupEntity[] | null;

  @Field(() => [MetricValueEntity], {
    description:
      "The metrics extras asks for, in the order asked, over the group's events; set when it asks for metrics.",
    nullable: true,
  })
  values?: MetricValueEntity[] | null;
}

/**
 * One page of the groups of one level: those beneath one parent, or the top level.
 */
@ObjectType("EventGroupPage", {
  description:
    "One page of the groups of one level of the tree. The next level of each group is its childPage.",
})
export class EventGroupPageNumberedEntity extends Numbered(
  EventGroupPageNodeEntity,
) {
  @Field(() => ID, {
    description:
      "The id of the group these are the children of; null for the top level.",
    nullable: true,
  })
  parent?: null | string;
}

// 📥 Arguments

/**
 * What the eventGroupPages query reads: the eventPage arguments, then the
 * parents to open, how deep, and what each group counts.
 */
@ArgumentsType()
export class EventGroupPagesArguments extends EventPageArguments {
  @Field(() => Int, {
    defaultValue: DEFAULT_GROUP_DEPTH,
    description: GROUP_DEPTH_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  depth?: null | number;

  @Field(() => EventGroupExtrasInputEntity, {
    description: GROUP_EXTRAS_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  extras?: EventGroupExtrasInputEntity | null;

  @Field(() => [ID], {
    description: GROUP_PARENTS_ARGUMENT_DESCRIPTION,
    nullable: true,
  })
  parents?: null | string[];
}
