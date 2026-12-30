import { Inject, Injectable } from "@nestjs/common";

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
    private readonly querySqlGroupingService: QuerySqlGroupingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A page of one facet's headings, from one statement. */
  private async rowsOf(
    facet: string,
    { filtering, pagination, path, sorts }: DictionaryRequest,
  ): Promise<DictionaryFacetRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, map } = await this.filteringService.prepare(
      filtering,
      binder,
      [facet, ...path.map(({ field }) => field)],
    );
    const statement = await this.querySqlGroupingService.compileFacet(
      {
        field: facet,
        filter,
        order: sorts.find(({ field }) => field === "count")?.order,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        path,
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
    const request = this.requestsService.read(input);
    const facet = request.facets[request.path.length];

    if (facet === undefined) {
      // A bad filter is refused at every depth.
      this.filteringService.check(request.filtering);

      return { headings: [], pageInfo: { ...request.pagination, total: 0 } };
    }

    const rows = await this.rowsOf(facet, request);

    const options = this.attributesService.headingOptionsOf(facet);

    return {
      headings: rows.flatMap(({ count, slug }) =>
        options
          .filter((option) => option.slug === slug)
          .map((option) => ({
            count: Number(count),
            filter: `${facet}/${option.slug}`,
            metrics: [],
            name: option.name,
            note: option.note ?? null,
          })),
      ),
      pageInfo: {
        ...request.pagination,
        total: rows[0]?.total ?? 0,
      },
    };
  }
}
