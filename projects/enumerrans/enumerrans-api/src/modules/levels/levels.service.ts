import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { BUCKETS, BucketsService, TAGS } from "@codebase/enumerrans-core";
import { QueryPathsService } from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";

import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import {
  ANALYTICAL_QUERY_SETTINGS,
  OTHER,
} from "../requests/requests.constants";
import { RequestsService } from "../requests/requests.service";

import type { LevelRow } from "../numbers-query/numbers-query.types";
import type {
  MetricDefinition,
  QueryRequest,
} from "../requests/requests.types";
import type { GraphQLData, Heading, LevelPage } from "@codebase/interface";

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
    private readonly bucketsService: BucketsService,
    private readonly queryPathsService: QueryPathsService,
    private readonly requestsService: RequestsService,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A heading's name and note: its tag's, its bucket's bounds, or Other. */
  private labelsOf(
    level: string,
    slug: string,
  ): { name: string; note: null | string }[] {
    if (slug === OTHER) return [{ name: "Other", note: null }];

    const bucket = BUCKETS.find((candidate) => candidate.slug === level);

    return bucket === undefined
      ? TAGS.filter((tag) => tag.slug === slug).map(({ name, note }) => ({
          name,
          note,
        }))
      : [
          {
            name: String(this.bucketsService.bucketNameOf(bucket, slug)),
            note: null,
          },
        ];
  }

  // 🌎 Public Methods

  /** A level's rows as headings, named from its bucket set or branch. */
  public headingsOf(
    rows: readonly (Partial<LevelRow> & Pick<LevelRow, "count" | "slug">)[],
    level: string,
    metrics: readonly MetricDefinition[],
  ): GraphQLData<Heading>[] {
    return rows.flatMap((row) => {
      const { count, slug } = row;
      if (slug === null || count === null) return [];

      // A heading the catalog does not name is left out.
      return this.labelsOf(level, slug).map((label) => ({
        count,
        filter: `${level}/${slug}`,
        metrics: metrics.map((metric) => {
          const value = row[metric.slug];

          return {
            slug: metric.slug,
            value: typeof value === "number" ? value : null,
          };
        }),
        ...label,
      }));
    });
  }

  /**
   * The headings a validated query opens under each path, and how many numbers
   * the path holds.
   * @throws as `compileLevel` does.
   */
  public async pages({ pagination, request }: QueryRequest): Promise<
    {
      groups: GraphQLData<LevelPage>;
      items: number;
    }[]
  > {
    const { parameters, sort, sql } =
      await this.numbersQueryService.compileLevel(request);
    const rows = await this.analyticalIngestService.query<LevelRow>(
      this.dataSource,
      { ...ANALYTICAL_QUERY_SETTINGS, sort, sql },
      parameters,
    );
    const { levels = [], metrics = [], paths = [[]] } = request;
    const level = levels[paths[0]?.length ?? 0] ?? "";
    const measured = this.requestsService.metricsOf(metrics);

    return this.queryPathsService.rowsOf(rows, paths.length).map((own) => ({
      groups: {
        headings: this.headingsOf(own, level, measured),
        pageInfo: {
          ...pagination,
          total: this.numbersQueryService.totalOf(own),
        },
      },
      items: own[0]?.items ?? 0,
    }));
  }
}
