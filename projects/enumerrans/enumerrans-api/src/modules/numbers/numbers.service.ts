import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { BitmapQueryService } from "@codebase/persistence";

import { BITMAP_TABLES } from "../requests/requests.constants";
import { guarded, toBitmapRequest } from "../requests/requests.utilities";

import {
  fieldsOf,
  fieldValuesOf,
  selectionOf,
  tagsOf,
} from "./numbers.utilities";

import type { NumberRowEntity, NumbersPageEntity } from "./numbers.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Pages the numbers an opened heading holds, with the fields and tags selected,
 * each page read in a fixed number of queries.
 */
@Injectable()
export class NumbersService {
  // 🏗 Dependency Injection

  constructor(
    private readonly bitmapQueryService: BitmapQueryService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The page of numbers the query opens.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public async numbers(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<NumbersPageEntity>> {
    return guarded(async () => {
      const request = toBitmapRequest(input);
      const { fields, tags } = selectionOf(request.selecting);
      const { members, total } = await this.bitmapQueryService.members(
        BITMAP_TABLES,
        request.query,
        request.position,
      );

      return {
        numbers: await this.rowsOf(members.map(Number), fields, tags),
        pageInfo: { ...request.pagination, total },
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
    const tagRows = await this.dataSource.query<
      { slug: string; value: number }[]
    >(
      `select distinct v.value, f.slug
       from unnest($1::int[]) as v(value)
       join filters f on f.tag_id is not null and rb_contains(f.numbers, v.value)
       order by f.slug`,
      [[...values]],
    );
    const rowsByValue = new Map(rows.map((row) => [Number(row["value"]), row]));

    return values.flatMap((value) => {
      const row = rowsByValue.get(value);

      return row === undefined
        ? []
        : [
            {
              fields: fieldValuesOf(row, fields),
              tags: tagRows
                .filter(
                  (tag) =>
                    tag.value === value &&
                    (wanted === undefined || wanted.has(tag.slug)),
                )
                .map(({ slug }) => slug),
              value,
            },
          ];
    });
  }
}
