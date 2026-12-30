import { Inject, Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";
import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlGroupingService,
} from "@codebase/persistence";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryFilteringService } from "../dictionary-filtering/dictionary-filtering.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import type { DictionaryRequest } from "../dictionary-requests/dictionary-requests.types";
import type { DictionaryFacetRow } from "./dictionary-facets.types";
import type { FacetPage, GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Groups the lemmas a query matches under the next facet's headings, in one DuckDB statement over the copies.
 */
@Injectable()
export class DictionaryFacetsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(DictionaryFilteringService)
    private readonly filteringService: DictionaryFilteringService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
    private readonly attributesService: AttributesService,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly queryPathsService: QueryPathsService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A page's rows as the facet's headings, each named by its option. */
  private headingsOf(
    facet: string,
    rows: readonly DictionaryFacetRow[],
  ): GraphQLData<FacetPage>["headings"] {
    const options = this.attributesService.headingOptionsOf(facet);

    return rows.flatMap(({ count, slug }) =>
      options
        .filter((option) => option.slug === slug)
        .map((option) => ({
          count: Number(count),
          filter: `${facet}/${option.slug}`,
          metrics: [],
          name: option.name,
          note: option.note ?? null,
        })),
    );
  }

  /** A page for each query, alike but for their paths. */
  private async pagesOf(
    inputs: readonly GraphQLData<QueryInput>[],
  ): Promise<GraphQLData<FacetPage>[]> {
    const requests = inputs.map((input) => this.requestsService.read(input));
    const request = this.queryPathsService.firstOf(requests);
    const facet = request.facets[request.path.length];

    if (facet === undefined) {
      // A bad filter is refused at every depth.
      this.filteringService.check(request.filtering);

      return requests.map(({ pagination }) => ({
        headings: [],
        pageInfo: { ...pagination, total: 0 },
      }));
    }

    const rows = await this.rowsOf(
      facet,
      request,
      requests.map(({ path }) => path),
    );

    return this.queryPathsService.rowsOf(rows, requests.length).map((own) => ({
      headings: this.headingsOf(facet, own),
      pageInfo: {
        ...request.pagination,
        total: own[0]?.total ?? 0,
      },
    }));
  }

  /** A page of one facet's headings for each path, from one statement. */
  private async rowsOf(
    facet: string,
    { filtering, pagination, path, sorts }: DictionaryRequest,
    paths: readonly DictionaryRequest["path"][],
  ): Promise<DictionaryFacetRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, map } = await this.filteringService.prepare(
      filtering,
      binder,
      // Every path opens the same attributes.
      [facet, ...path.map(({ field }) => field)],
    );
    const statement = await this.querySqlGroupingService.compileFacet(
      {
        field: facet,
        filter,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        paths,
        // Any other sort orders the lemmas.
        sorting: sorts.filter(({ field }) => field === "count"),
      },
      map,
      binder,
    );

    return this.analyticalIngestService.query<DictionaryFacetRow>(
      this.lexemeRepository.manager.dataSource,
      statement,
      [...binder.parameters],
    );
  }

  // 🌎 Public Methods

  /**
   * A page of the headings the path opens.
   * @throws a GraphQL error for an unknown slug or invalid query.
   */
  public async facet(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<FacetPage>> {
    return this.queryPathsService.firstOf(await this.pagesOf([input]));
  }

  /**
   * What `facet` answers for each path, all from one statement.
   * @throws as `facet` does, or BAD_USER_INPUT for bad paths.
   */
  public async facetByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): Promise<GraphQLData<FacetPage>[]> {
    return this.pagesOf(this.queryPathsService.queriesOf(input, paths));
  }
}
