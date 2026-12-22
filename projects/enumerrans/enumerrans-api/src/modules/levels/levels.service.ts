import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { metricsSchema } from "@codebase/interface";
import { BitmapQueryService } from "@codebase/persistence";

import { BITMAP_TABLES } from "../requests/requests.constants";
import { guarded, toBitmapRequest } from "../requests/requests.utilities";

import {
  headingsOf,
  measuresOf,
  metricsOf,
} from "./modules/headings/headings.utilities";

import type { HeadingLabel } from "./levels.types";
import type { LevelPageEntity } from "./modules/headings/headings.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";
import type { BitmapHeading } from "@codebase/persistence";

/**
 * Answers a query's level: the headings the opened path leads to, counted by
 * the bitmap query service, named from their tags, and measured by metrics.
 */
@Injectable()
export class LevelsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly bitmapQueryService: BitmapQueryService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What names and notes each heading's filter, found in one query. */
  private async labels(
    headings: readonly BitmapHeading[],
  ): Promise<HeadingLabel[]> {
    return this.dataSource.query<HeadingLabel[]>(
      `select g.slug as "group", f.slug, f.value, f.start, f."end", g.field, t.name, t.note
       from filters f
       join groups g on g.id = f.group_id
       left join tags t on t.id = f.tag_id
       join unnest($1::text[], $2::text[]) as r(group_slug, slug) on r.group_slug = g.slug and r.slug = f.slug`,
      [
        headings.map(({ filter }) => filter.group),
        headings.map(({ filter }) => filter.slug),
      ],
    );
  }

  // 🌎 Public Methods

  /**
   * One page of headings with the metrics asked for.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public async level(
    input: GraphQLData<QueryInput>,
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<LevelPageEntity>> {
    return guarded(async () => {
      const request = toBitmapRequest(input);
      const metrics = metricsOf(metricsSchema.parse(metricSlugs));
      const { headings, total } = await this.bitmapQueryService.level(
        BITMAP_TABLES,
        { ...request.query, measures: measuresOf(metrics) },
        request.position,
      );

      return {
        headings: headingsOf(headings, await this.labels(headings), metrics),
        pageInfo: { ...request.pagination, total },
      };
    });
  }
}
