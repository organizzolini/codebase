import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
} from "@nestjs/graphql";

import { EventPageArguments } from "../events/events.entities";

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
