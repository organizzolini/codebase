import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { metricsSchema } from "@codebase/interface";
import { queryAnalytical } from "@codebase/persistence";

import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { totalOf } from "../numbers-query/numbers-query.utilities";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import {
  guarded,
  metricsOf,
  toQueryRequest,
} from "../requests/requests.utilities";

import { headingsOf } from "./levels.utilities";

import type { LevelRow } from "../numbers-query/numbers-query.types";
import type { QueryRequest } from "../requests/requests.types";
import type { GraphQLData, LevelPage, QueryInput } from "@codebase/interface";

/**
 * Answers a query's level: the headings the opened path leads to, counted and
 * measured by one analytical statement, and named from the catalog.
 */
@Injectable()
export class LevelsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersQueryService: NumbersQueryService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * One page of headings with the metrics asked for.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public async level(
    input: GraphQLData<QueryInput>,
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<LevelPage>> {
    return guarded(async () => {
      const metrics = metricsSchema.parse(metricSlugs);
      const { groups } = await this.page(toQueryRequest(input, metrics));

      return groups;
    });
  }

  /**
   * The headings a validated query opens, and how many numbers its path holds.
   * @throws as `compileLevel` does.
   */
  public async page({ pagination, request }: QueryRequest): Promise<{
    groups: GraphQLData<LevelPage>;
    items: number;
  }> {
    const { parameters, sort, sql } =
      this.numbersQueryService.compileLevel(request);
    const rows = await queryAnalytical<LevelRow>(
      this.dataSource,
      { ...ANALYTICAL_QUERY_SETTINGS, sort, sql },
      parameters,
    );
    const { levels = [], metrics = [], path = [] } = request;

    return {
      groups: {
        headings: headingsOf(
          rows,
          levels[path.length] ?? "",
          metricsOf(metrics),
        ),
        pageInfo: { ...pagination, total: totalOf(rows) },
      },
      items: rows[0]?.items ?? 0,
    };
  }
}
