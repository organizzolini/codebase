// 🧬 Entities

import {
  ArgsType as ArgumentsType,
  Field,
  ID,
  InputType,
  Int,
  ObjectType,
} from "@nestjs/graphql";

import { AUTHOR_ERA_MEMBERS } from "../../../authors/modules/author-queries/author-queries.entities";
import { LibraryGroupField, LibrarySortInput } from "../sort/sort.entities";

import type { AuthorEra } from "@codebase/lexico-db";

/** An inclusive range. A missing bound leaves that side open. */
@InputType("LibraryRange")
export class LibraryRangeInput {
  @Field(() => Int, {
    description: "The highest value kept, inclusive.",
    nullable: true,
  })
  public max?: null | number;

  @Field(() => Int, {
    description: "The lowest value kept, inclusive.",
    nullable: true,
  })
  public min?: null | number;
}

/**
 * Filters on the library. Each filter narrows the Texts an author card
 * carries; an author's own attributes filter the card itself. Filters combine
 * with each other and with search using AND. An empty list filters nothing.
 */
@InputType("LibraryFilters")
export class LibraryFiltersInput {
  @Field(() => LibraryRangeInput, {
    description:
      "Authors whose years overlap this range. Authors missing a start or end year are left out, even when the range has one bound.",
    nullable: true,
  })
  public authorYears?: LibraryRangeInput | null;

  @Field(() => [AUTHOR_ERA_MEMBERS], {
    description: "Authors in any of these eras.",
    nullable: true,
  })
  public eras?: AuthorEra[] | null;

  @Field(() => [String], {
    description: "Inscriptions of any of these EDCS types.",
    nullable: true,
  })
  public inscriptionTypes?: null | string[];

  @Field(() => LibraryRangeInput, {
    description:
      "Inscriptions whose dating overlaps this range. Texts missing a start or end year are left out, even when the range has one bound.",
    nullable: true,
  })
  public inscriptionYears?: LibraryRangeInput | null;

  @Field(() => LibraryRangeInput, {
    description: "Texts with a line count in this range.",
    nullable: true,
  })
  public lineCount?: LibraryRangeInput | null;

  @Field(() => [String], {
    description: "Inscriptions made of any of these materials.",
    nullable: true,
  })
  public materials?: null | string[];

  @Field(() => LibraryRangeInput, {
    description: "Texts whose edition was printed in this range.",
    nullable: true,
  })
  public printYears?: LibraryRangeInput | null;

  @Field(() => [String], {
    description: "Inscriptions found in any of these provinces.",
    nullable: true,
  })
  public provinces?: null | string[];

  @Field(() => LibraryRangeInput, {
    description: "Texts with a word count in this range.",
    nullable: true,
  })
  public wordCount?: LibraryRangeInput | null;
}

/** Arguments for one page of the library: search, filters, sort, and page. */
@ArgumentsType()
export class LibraryArguments {
  @Field(() => LibraryFiltersInput, {
    description: "Narrows the authors and Texts the library keeps.",
    nullable: true,
  })
  public filters?: LibraryFiltersInput | null;

  @Field(() => [LibraryGroupField], {
    description:
      "The attributes to group authors by, first is the outermost. Each leads the order.",
    nullable: true,
  })
  public group?: LibraryGroupField[] | null;

  @Field(() => Int, {
    description: "The 1-based page to return. Defaults to 1.",
    nullable: true,
  })
  public page?: null | number;

  @Field(() => Int, {
    description: "Authors per page. Defaults to 24, at most 100.",
    nullable: true,
  })
  public pageSize?: null | number;

  @Field(() => String, {
    description:
      "Matches every searchable attribute of authors and texts. Blank means no search.",
    nullable: true,
  })
  public search?: null | string;

  @Field(() => [LibrarySortInput], {
    description:
      "The attributes to order by, first is the primary key. Defaults to author name.",
    nullable: true,
  })
  public sort?: LibrarySortInput[] | null;
}

/** Arguments for one page of the Texts under a Text. */
@ArgumentsType()
export class LibraryChildrenArguments {
  @Field(() => Int, {
    description: "The 1-based page to return. Defaults to 1.",
    nullable: true,
  })
  public page?: null | number;

  @Field(() => Int, {
    description: "Texts per page. Defaults to 100, at most 100.",
    nullable: true,
  })
  public pageSize?: null | number;

  @Field(() => ID)
  public parentTextId!: string;

  @Field(() => String, {
    description: "Marks matches in the children; never narrows them.",
    nullable: true,
  })
  public search?: null | string;
}

/** One value a library filter may take, with how many inscriptions carry it. */
@ObjectType("LibraryFacetValue")
export class LibraryFacetValueType {
  @Field(() => Int, { description: "How many Texts carry this value." })
  public count!: number;

  @Field(() => String, { description: "The stored value." })
  public value!: string;
}

/** The values present in the data for each data-driven library filter. */
@ObjectType("LibraryFacets")
export class LibraryFacetsType {
  @Field(() => [LibraryFacetValueType], {
    description: "Distinct inscription types, sorted by value.",
  })
  public inscriptionTypes!: LibraryFacetValueType[];

  @Field(() => [LibraryFacetValueType], {
    description: "Distinct inscription materials, sorted by value.",
  })
  public materials!: LibraryFacetValueType[];

  @Field(() => [LibraryFacetValueType], {
    description: "Distinct inscription provinces, sorted by value.",
  })
  public provinces!: LibraryFacetValueType[];
}

/** Arguments for one page of an author's top-level works. */
@ArgumentsType()
export class LibraryWorksArguments extends LibraryArguments {
  @Field(() => ID)
  public authorId!: string;
}
