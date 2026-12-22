import { Field, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/** What a view selects of each number. */
@ObjectType("ViewSelecting")
export class ViewSelectingEntity {
  @Field(() => [String], { description: "The field slugs it selects." })
  fields!: string[];

  @Field(() => [String], { description: "The tag slugs it selects." })
  tags!: string[];
}

/** A preset view the number explorer offers. */
@ObjectType("View")
export class ViewEntity {
  @Field(() => [String], { description: "The group slugs it nests by." })
  grouping!: string[];

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => ViewSelectingEntity, {
    description: "What it selects, when it selects anything of its own.",
    nullable: true,
  })
  selecting!: null | ViewSelectingEntity;

  @Field(() => String, { description: "The view's slug." })
  slug!: string;
}
