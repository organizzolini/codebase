import { Field, ObjectType } from "@nestjs/graphql";

import { FacetPageInfo, HeadingProperty } from "@codebase/interface";

import { LibraryMatchType } from "./modules/library-matching/library-matching.entities";

import type { GraphQLData } from "@codebase/interface";

// 🧬 Entities

/** A readable text, with the attributes a query selected. */
@ObjectType("LibraryTextRow")
export class LibraryTextRowEntity {
  @Field(() => [LibraryMatchType], {
    description:
      "Where a search is in what the row shows, `title` or an attribute's slug: offsets into its text, or into its value's name. A field's are together, in order, and never overlap.",
  })
  matches!: LibraryMatchType[];

  @Field(() => [HeadingProperty], {
    description:
      "Each attribute selected and its values, but for those an opened heading shows.",
  })
  properties!: HeadingProperty[];

  @Field(() => String, { description: "The Reader's address of it." })
  slug!: string;

  @Field(() => String)
  title!: string;
}

/** One page of the texts a query matches. */
@ObjectType("LibraryTextPage")
export class LibraryTextPageEntity {
  @Field(() => FacetPageInfo, {
    description: "The page's place and size, and how many texts there are.",
  })
  pageInfo!: GraphQLData<FacetPageInfo>;

  @Field(() => [LibraryTextRowEntity])
  texts!: LibraryTextRowEntity[];
}
