// 🧬 Entities

import { Field, Int, ObjectType } from "@nestjs/graphql";

import { AuthorType } from "../../../authors/modules/author-queries/author-queries.entities";
import { TextType } from "../../../texts/modules/text-queries/text-queries.entities";
import { LibraryMatchType } from "../library-texts/modules/library-matching/library-matching.entities";

/** A Text on an author card, with the spans its search matched. */
@ObjectType("LibraryText")
export class LibraryTextType {
  @Field(() => Int, {
    description: "The Texts directly under this one, whatever the search.",
  })
  public childCount!: number;

  @Field(() => [LibraryMatchType])
  public matches!: LibraryMatchType[];

  @Field(() => TextType, {
    description: "The Text. Its parentText is the book it belongs to, if any.",
  })
  public text!: TextType;
}

/** An author card: the author, what matched, and its top-level works. */
@ObjectType("LibraryAuthor")
export class LibraryAuthorType {
  @Field(() => AuthorType)
  public author!: AuthorType;

  @Field(() => [LibraryMatchType])
  public matches!: LibraryMatchType[];

  @Field(() => Int, {
    description: "Every top-level work in scope, even when works omits some.",
  })
  public workCount!: number;

  @Field(() => [LibraryTextType], {
    description:
      "The card's top-level works in scope, at most 50. A work whose child matches is in scope.",
  })
  public works!: LibraryTextType[];
}

/** One page of library author cards. */
@ObjectType("LibraryPage")
export class LibraryPageType {
  @Field(() => [LibraryAuthorType])
  public authors!: LibraryAuthorType[];

  @Field(() => Int)
  public pageCount!: number;

  @Field(() => Int)
  public totalCount!: number;
}

/** One page of Texts under an author or a Text. */
@ObjectType("LibraryTextsPage")
export class LibraryTextsPageType {
  @Field(() => Int)
  public pageCount!: number;

  @Field(() => [LibraryTextType])
  public texts!: LibraryTextType[];

  @Field(() => Int)
  public totalCount!: number;
}
