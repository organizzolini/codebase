import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { LIBRARY_WORKS_PAGE_SIZE } from "./library.constants";
import { LibraryService } from "./library.service";
import { LibraryPageType } from "./modules/cards/library-page.entities";
import { LibraryTextsPageType } from "./modules/cards/library-texts-page.entities";
import { LibraryArguments } from "./modules/filtering/library-arguments.entities";
import { LibraryChildrenArguments } from "./modules/filtering/library-children-arguments.entities";
import { LibraryFacetsType } from "./modules/filtering/library-facets.entities";
import { LibraryWorksArguments } from "./modules/filtering/library-works-arguments.entities";
import { LibraryQueryService } from "./modules/query/library-query.service";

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
  @Query(() => LibraryPageType, { name: "library" })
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
  @Query(() => LibraryTextsPageType, { name: "libraryChildren" })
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
  @Query(() => LibraryFacetsType, { name: "libraryFacets" })
  public async libraryFacets(): Promise<LibraryFacetsType> {
    return Object.assign(
      new LibraryFacetsType(),
      await this.libraryService.listLibraryFacets(),
    );
  }

  /** Pages one author's top-level works in scope, as its card lists them. */
  @Query(() => LibraryTextsPageType, { name: "libraryWorks" })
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
