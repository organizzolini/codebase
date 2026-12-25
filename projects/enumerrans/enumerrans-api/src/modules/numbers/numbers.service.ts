import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { metricsSchema } from "@codebase/interface";
import { queryAnalytical } from "@codebase/persistence";

import { LevelsService } from "../levels/levels.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { totalOf } from "../numbers-query/numbers-query.utilities";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import { guarded, toQueryRequest } from "../requests/requests.utilities";

import {
  fieldsOf,
  fieldValuesOf,
  selectionOf,
  tagsOf,
} from "./numbers.utilities";

import type { NumbersRow } from "../numbers-query/numbers-query.types";
import type { TagSelection } from "../requests/requests.types";
import type { NumberRowEntity, NumbersPageEntity } from "./numbers.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Answers a query with its level's headings, through `LevelsService`, or with a
 * page of numbers, whose fields and tags two Postgres queries read.
 */
@Injectable()
export class NumbersService {
  // 🏗 Dependency Injection

  constructor(
    private readonly levelsService: LevelsService,
    private readonly numbersQueryService: NumbersQueryService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The values' selected tags; only an opened branch reads the tag tree. */
  private async tagRowsOf(
    values: readonly number[],
    { carried, children }: TagSelection,
  ): Promise<{ slug: string; value: string }[]> {
    if (children.length === 0) {
      return this.dataSource.query(
        `select n.value, t.slug
         from number_tags n
         join tags t on t.id = n.tag_id
         where n.value = any($1::bigint[]) and ($2::text[] is null or t.slug = any($2))
         order by t.slug`,
        [[...values], carried],
      );
    }

    return this.dataSource.query(
      `select distinct n.value, t.slug
       from number_tags n
       join tag_trees r on r.descendant_id = n.tag_id
       join tags t on t.id = r.ancestor_id
       where n.value = any($1::bigint[])
         and ((t.id = n.tag_id and ($2::text[] is null or t.slug = any($2))) or t.slug = any($3::text[]))
       order by t.slug`,
      [[...values], carried, children],
    );
  }

  // 🌎 Public Methods

  /**
   * Headings until the path is as deep as the grouping, then numbers.
   * @throws NOT_FOUND or BAD_USER_INPUT for a bad query.
   */
  public async numbers(
    input: GraphQLData<QueryInput>,
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<NumbersPageEntity>> {
    return guarded(async () => {
      const metrics = metricsSchema.parse(metricSlugs);
      const query = toQueryRequest(input, metrics);
      const { pagination, request, selecting } = query;
      // Checked at every level, though only numbers are selected.
      const { fields, tags } = selectionOf(selecting);
      const { levels = [], path = [] } = request;

      if (levels.length > path.length) {
        const { groups, items } = await this.levelsService.page(query);

        return {
          groups,
          numbers: null,
          pageInfo: { ...pagination, total: items },
        };
      }

      const { parameters, sort, sql } =
        await this.numbersQueryService.compileNumbers(request);
      const rows = await queryAnalytical<NumbersRow>(
        this.dataSource,
        { ...ANALYTICAL_QUERY_SETTINGS, sort, sql },
        parameters,
      );
      const values = rows.flatMap(({ id }) =>
        id === null ? [] : [Number(id)],
      );

      return {
        groups: null,
        numbers: await this.rowsOf(values, fields, tags),
        pageInfo: { ...pagination, total: totalOf(rows) },
      };
    });
  }

  /**
   * The stored numbers among `values`, in order, with the named fields
   * and tags, or all.
   * @throws NOT_FOUND for an unknown field or tag slug.
   */
  public async rowsOf(
    values: readonly number[],
    fieldSlugs?: readonly string[],
    tagSlugs?: readonly string[],
  ): Promise<GraphQLData<NumberRowEntity>[]> {
    const fields = fieldsOf(fieldSlugs);
    const wanted = tagsOf(tagSlugs);
    const columns = fields.map(({ column }) => `, "${column}"`).join("");
    const rows = await this.dataSource.query<Record<string, unknown>[]>(
      `select "value"${columns} from numbers where "value" = any($1::bigint[])`,
      [[...values]],
    );
    const tagRows = await this.tagRowsOf(values, wanted);
    const rowsByValue = new Map(rows.map((row) => [Number(row["value"]), row]));

    return values.flatMap((value) => {
      const row = rowsByValue.get(value);

      return row === undefined
        ? []
        : [
            {
              fields: fieldValuesOf(row, fields),
              tags: tagRows
                .filter((tag) => Number(tag.value) === value)
                .map(({ slug }) => slug),
              value,
            },
          ];
    });
  }
}
