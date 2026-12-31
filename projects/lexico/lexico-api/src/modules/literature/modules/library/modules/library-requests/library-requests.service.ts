import { Inject, Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";
import { InjectRepository, type Repository, Text } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlFilteringService,
} from "@codebase/persistence";

import { QueryFiltersService } from "../../../../../queries/modules/query-filters/query-filters.service";
import { QueriesService } from "../../../../../queries/queries.service";
import { LIBRARY_METRICS } from "../library-attributes/library-attributes.constants";
import { LibraryAttributesService } from "../library-attributes/library-attributes.service";

import { LibraryMapService } from "./modules/library-map/library-map.service";

import type { LibraryCompiler, LibraryRequest } from "./library-requests.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Checks a library query against its attributes, and runs the statement it
 * compiles to, for every module that answers one.
 */
@Injectable()
export class LibraryRequestsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    @Inject(LibraryAttributesService)
    private readonly libraryAttributesService: LibraryAttributesService,
    @Inject(LibraryMapService)
    private readonly libraryMapService: LibraryMapService,
    @Inject(QueriesService)
    private readonly queriesService: QueriesService,
    @Inject(QueryFiltersService)
    private readonly queryFiltersService: QueryFiltersService,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly queryPathsService: QueryPathsService,
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The queries, alike but for their paths, checked in full at any depth.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public async read(
    inputs: readonly GraphQLData<QueryInput>[],
  ): Promise<LibraryRequest[]> {
    const { attributes } = await this.libraryAttributesService.findAll();
    const requests = inputs.map((input) =>
      this.queriesService.read(
        input,
        attributes,
        LIBRARY_METRICS.map(({ slug }) => slug),
      ),
    );
    const input = this.queryPathsService.firstOf(inputs);
    const { filtering } = this.queryPathsService.firstOf(requests);
    const selection = this.queriesService.selectionOf(input, attributes);
    const filter = this.queryFiltersService.read(filtering, attributes);
    // Exceptions to years are refused only as the map compiles them.
    await this.querySqlFilteringService.compileFilter(
      filter,
      this.libraryMapService.map,
      new QuerySqlBinder(),
    );

    return requests.map(({ facets, pagination, path, sorts }) => ({
      attributes,
      facets,
      filter,
      pagination,
      path,
      selection,
      sorts,
    }));
  }

  /** The rows of a statement over the copies of the texts. */
  public async run<Row extends object>(
    compile: LibraryCompiler,
  ): Promise<Row[]> {
    const binder = new QuerySqlBinder();
    const statement = await compile(this.libraryMapService.map, binder);

    return this.analyticalIngestService.query<Row>(
      this.textRepository.manager.dataSource,
      statement,
      [...binder.parameters],
    );
  }
}
