import { Field, ID, ObjectType } from "@nestjs/graphql";

import { Numbered } from "@codebase/interface";

import { EventGroupNodeEntity } from "../events/events.entities";
import { EventPageEntity } from "../events/modules/paging/event-page.entities";
import { MetricGroupEntity } from "../metrics/modules/results/metric-group.entities";
import { MetricValueEntity } from "../metrics/modules/results/metric-value.entities";

// 🧬 Entities

/**
 * One group of a page, closed or carrying its contents.
 */
@ObjectType("EventGroupPageNode", {
  description:
    "One group of a page. Its children are always empty: ask again with the group as a parent for its pages of children.",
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
    "One page of the groups of one level of the tree. Each group's children stay empty: its next level is its childPage.",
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
