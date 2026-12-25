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
      const { pagination, request } = toQueryRequest(input, metrics);
      const { parameters, sort, sql } =
        this.numbersQueryService.compileLevel(request);
      const rows = await queryAnalytical<LevelRow>(
        this.dataSource,
        { ...ANALYTICAL_QUERY_SETTINGS, sort, sql },
        parameters,
      );
      const { levels = [], path = [] } = request;

      return {
        headings: headingsOf(
          rows,
          levels[path.length] ?? "",
          metricsOf(metrics),
        ),
        pageInfo: { ...pagination, total: totalOf(rows) },
      };
    });
  }
}
