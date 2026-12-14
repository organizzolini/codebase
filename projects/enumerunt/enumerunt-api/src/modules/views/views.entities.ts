import { Field, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/** A preset view the number explorer offers. */
@ObjectType("View")
export class ViewEntity {
  @Field(() => [String], { description: "The group slugs it nests by." })
  grouping!: string[];

  @Field(() => String)
  name!: string;

  @Field(() => String)
  note!: string;

  @Field(() => String, { description: "The view's slug." })
  slug!: string;
}
