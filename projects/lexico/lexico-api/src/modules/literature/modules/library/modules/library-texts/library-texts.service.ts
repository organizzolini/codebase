import { Inject, Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";
import { QuerySqlPaginationService } from "@codebase/persistence";

import { LibraryRequestsService } from "../library-requests/library-requests.service";

import { LibraryMatchingService } from "./modules/library-matching/library-matching.service";
import { LibrarySelectionService } from "./modules/library-selection/library-selection.service";

import type { LibraryRequest } from "../library-requests/library-requests.types";
import type { LibraryTextPageEntity } from "./library-texts.entities";
import type { LibraryTextsRow } from "./modules/library-selection/library-selection.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Pages the texts a query matches, in one DuckDB statement over the copies.
 */
@Injectable()
export class LibraryTextsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryMatchingService)
    private readonly libraryMatchingService: LibraryMatchingService,
    @Inject(LibraryRequestsService)
    private readonly libraryRequestsService: LibraryRequestsService,
    @Inject(LibrarySelectionService)
    private readonly librarySelectionService: LibrarySelectionService,
    private readonly queryPathsService: QueryPathsService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A page for each query, alike but for their paths. */
  private async pagesOf(
    inputs: readonly GraphQLData<QueryInput>[],
  ): Promise<GraphQLData<LibraryTextPageEntity>[]> {
    const requests = await this.libraryRequestsService.read(inputs);
    const request = this.queryPathsService.firstOf(requests);
    // Every path opens the same attributes.
    const shown = this.librarySelectionService.shownOf(request);
    const rows = await this.rowsOf(
      request,
      shown,
      requests.map(({ path }) => path),
    );

    return this.queryPathsService.rowsOf(rows, requests.length).map((own) => ({
      pageInfo: { ...request.pagination, total: own[0]?.total ?? 0 },
      texts: this.textsOf(own, request, shown),
    }));
  }

  /** A page of the texts for each path, with the attributes shown. */
  private async rowsOf(
    { attributes, filter, pagination, sorts }: LibraryRequest,
    shown: readonly string[],
    paths: readonly LibraryRequest["path"][],
  ): Promise<LibraryTextsRow[]> {
    return this.libraryRequestsService.run<LibraryTextsRow>(
      async (map, binder) =>
        this.querySqlPaginationService.compilePage(
          {
            ...this.librarySelectionService.columnsOf(shown),
            filter,
            page: {
              limit: pagination.size,
              offset: (pagination.page - 1) * pagination.size,
            },
            paths,
            // A count or a metric orders headings, not texts.
            sorting: sorts.filter(({ field }) =>
              attributes.some(({ slug }) => slug === field),
            ),
          },
          map,
          binder,
        ),
    );
  }

  /** A page's rows as texts, with what a search finds in each. */
  private textsOf(
    rows: readonly LibraryTextsRow[],
    request: LibraryRequest,
    shown: readonly string[],
  ): GraphQLData<LibraryTextPageEntity>["texts"] {
    return rows.flatMap((row) => {
      const { slug, title } = row;
      // A page past the last keeps one row, for its total.
      if (slug === null || title === null) return [];

      const properties = this.librarySelectionService.propertiesOf(row, shown);
      const matches = this.libraryMatchingService.matchesOf(
        { properties, title },
        request,
      );

      return [{ matches, properties, slug, title }];
    });
  }

  // 🌎 Public Methods

  /**
   * The page of texts the path opens.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async texts(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<LibraryTextPageEntity>> {
    return this.queryPathsService.firstOf(await this.pagesOf([input]));
  }

  /**
   * What `texts` answers for each path, all from one statement.
   * @throws as `texts` does, or BAD_USER_INPUT for bad paths.
   */
  public async textsByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): Promise<GraphQLData<LibraryTextPageEntity>[]> {
    return this.pagesOf(this.queryPathsService.queriesOf(input, paths));
  }
}
