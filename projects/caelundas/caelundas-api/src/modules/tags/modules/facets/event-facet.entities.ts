import { Field, ID, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * Shared fields of a tag field and its values.
 */
@ObjectType({ isAbstract: true })
class EventFacetNodeEntity {
  @Field(() => String, {
    description: "The slug of a lucide icon for the tag, if it has one.",
    nullable: true,
  })
  icon!: null | string;

  @Field(() => ID)
  id!: string;

  @Field(() => Boolean, {
    description:
      "Whether the tag is one of the defaults events group by when no level is picked.",
  })
  isDefaultGroup!: boolean;

  @Field(() => Boolean, {
    description:
      "Whether the Filter menu offers the tag as a value; filtering on a tag it leaves out is still accepted.",
  })
  isFilterable!: boolean;

  @Field(() => Boolean, {
    description:
      "Whether the Group menu offers the tag as a level; grouping by a tag whose flag is false is rejected.",
  })
  isGroupable!: boolean;

  @Field(() => Boolean, {
    description:
      "Whether the Select menu offers the tag as a column; selecting a tag whose flag is false is rejected.",
  })
  isSelectable!: boolean;

  @Field(() => Boolean, {
    description:
      "Whether the Sort menu offers the tag; sorting by a tag whose flag is false is rejected.",
  })
  isSortable!: boolean;

  @Field(() => String, {
    description:
      "The tag's display name; a value's is prefixed with its field's name when another value shares it.",
  })
  name!: string;

  @Field(() => String, {
    description: "What the tag means, if it says.",
    nullable: true,
  })
  note!: null | string;

  @Field(() => String, {
    description:
      "For display only: the heading a field sits under, or the section of its field's list a value sits in.",
    nullable: true,
  })
  section!: null | string;

  @Field(() => String, {
    description: "The tag's name as a slug, unique among its siblings.",
  })
  slug!: string;
}

/**
 * A tag a facet offers.
 */
@ObjectType("EventFacetValue")
export class EventFacetValueEntity extends EventFacetNodeEntity {
  @Field(() => Int, {
    description:
      "The events that carry the tag, among those that touch the days of the date filter, or all of them with none.",
  })
  count!: number;
}

/**
 * One tag field and its values. Not a
 * GraphQL type itself: EventTagRoot extends it.
 */
@ObjectType({ isAbstract: true })
export class EventFacetEntity extends EventFacetNodeEntity {
  @Field(() => [EventFacetValueEntity], {
    description: "The field's values, in rank order.",
  })
  values!: EventFacetValueEntity[];
}

/**
 * A tag field, or one derived from each event's times, as the menus list it.
 */
@ObjectType("EventTagRoot")
export class EventTagRootEntity extends EventFacetEntity {
  @Field(() => Boolean, {
    description:
      "Whether the field is derived from each event's times, such as its year, rather than one of its tags.",
  })
  isDerived!: boolean;
}
