import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { queryAnalytical } from "@codebase/persistence";

import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { totalOf } from "../numbers-query/numbers-query.utilities";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import { metricsOf } from "../requests/requests.utilities";

import { headingsOf } from "./levels.utilities";

import type { LevelRow } from "../numbers-query/numbers-query.types";
import type { QueryRequest } from "../requests/requests.types";
import type { GraphQLData, LevelPage } from "@codebase/interface";

/**
 * Reads a query's level for `numbers`: the headings the opened path leads to,
 * counted and measured by one analytical statement, and named from the catalog.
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
   * The headings a validated query opens, and how many numbers its path holds.
   * @throws as `compileLevel` does.
   */
  public async page({ pagination, request }: QueryRequest): Promise<{
    groups: GraphQLData<LevelPage>;
    items: number;
  }> {
    const { parameters, sort, sql } =
      await this.numbersQueryService.compileLevel(request);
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
