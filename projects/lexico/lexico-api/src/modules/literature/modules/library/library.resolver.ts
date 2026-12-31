import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { LibraryService } from "./library.service";
import {
  LibraryPageType,
  LibraryTextsPageType,
} from "./modules/cards/cards.entities";
import {
  LibraryArguments,
  LibraryChildrenArguments,
  LibraryFacetsType,
  LibraryWorksArguments,
} from "./modules/filtering/filtering.entities";
import { LIBRARY_WORKS_PAGE_SIZE } from "./modules/library-query/library-query.constants";
import { LibraryQueryService } from "./modules/library-query/library-query.service";

/**
 * GraphQL resolver for the library: author cards, paged and searched.
 */
@Resolver()
export class LibraryResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(LibraryService)
    private readonly libraryService: LibraryService,
    @Inject(LibraryQueryService)
    private readonly queryService: LibraryQueryService,
  ) {}

  // 🔎 Queries

  /** Pages the library's author cards, filtered, sorted, and searched. */
  @Query(() => LibraryPageType, {
    deprecationReason: "Read libraryFacet.",
    name: "library",
  })
  public async library(
    @Arguments() arguments_: LibraryArguments,
  ): Promise<LibraryPageType> {
    return this.queryService.toLibraryPageType(
      await this.libraryService.listLibraryPage(
        this.queryService.parseLibraryArguments(arguments_),
      ),
    );
  }

  /** Pages the Texts under a Text, numbered titles in numeric order. */
  @Query(() => LibraryTextsPageType, {
    deprecationReason: "Read libraryTexts.",
    name: "libraryChildren",
  })
  public async libraryChildren(
    @Arguments() arguments_: LibraryChildrenArguments,
  ): Promise<LibraryTextsPageType> {
    return this.queryService.toLibraryTextsPageType(
      await this.libraryService.listLibraryChildren(
        this.queryService.parseLibraryChildrenArguments(arguments_),
      ),
    );
  }

  /** The distinct provinces, inscription types, and materials in the data. */
  @Query(() => LibraryFacetsType, {
    deprecationReason: "Read libraryAttributes.",
    name: "libraryFacets",
  })
  public async libraryFacets(): Promise<LibraryFacetsType> {
    return Object.assign(
      new LibraryFacetsType(),
      await this.libraryService.listLibraryFacets(),
    );
  }

  /** Pages one author's top-level works in scope, as its card lists them. */
  @Query(() => LibraryTextsPageType, {
    deprecationReason: "Read libraryFacet.",
    name: "libraryWorks",
  })
  public async libraryWorks(
    @Arguments() arguments_: LibraryWorksArguments,
  ): Promise<LibraryTextsPageType> {
    const { authorId, ...rest } = arguments_;
    return this.queryService.toLibraryTextsPageType(
      await this.libraryService.listLibraryWorks(
        authorId,
        this.queryService.parseLibraryArguments({
          ...rest,
          pageSize: rest.pageSize ?? LIBRARY_WORKS_PAGE_SIZE,
        }),
      ),
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
