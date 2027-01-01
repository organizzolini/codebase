import { Field, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/** One matched span of a field, as offsets into the field's value. */
@ObjectType("LibraryMatch")
export class LibraryMatchEntity {
  @Field(() => Int, { description: "Offset just past the match." })
  public end!: number;

  @Field({ description: "The field the match is in, such as `title`." })
  public field!: string;

  @Field(() => Int, { description: "Offset of the first character matched." })
  public start!: number;
}
