import { Injectable } from "@nestjs/common";
import { ModuleRef as ModuleReference } from "@nestjs/core";
import { getDataSourceToken } from "@nestjs/typeorm";

import { UnknownSlugError } from "./bitmap-query.constants";
import {
  compileLevel,
  compileLookup,
  compileMembers,
  firstUnknownSlug,
} from "./bitmap-query.utilities";

import type {
  BitmapLevel,
  BitmapLevelRow,
  BitmapLookupRow,
  BitmapMemberRow,
  BitmapMembers,
  BitmapPosition,
  BitmapQuery,
  BitmapStatement,
  BitmapTables,
  FilterReference,
} from "./bitmap-query.types";
import type { DataSource } from "typeorm";

/**
 * Answers a filter tree, grouped level counts and paged members from roaring bitmaps in the adopter's tables.
 * Roaring bitmaps are 32-bit: the member key column may be `integer` or `bigint`, but its values must stay below 2^31, or Postgres errors on the cast.
 */
@Injectable()
export class BitmapQueryService {
  // 🏗 Dependency Injection

  constructor(private readonly moduleReference: ModuleReference) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs a compiled statement on the application's data source. */
  private async run<Row>(statement: BitmapStatement): Promise<Row[]> {
    const dataSource = this.moduleReference.get<DataSource>(
      getDataSourceToken(),
      { strict: false },
    );

    return dataSource.query<Row[]>(statement.text, [...statement.parameters]);
  }

  /** Throws when a level, filter or path filter of the query names no stored row. */
  private async verify(
    tables: BitmapTables,
    query: BitmapQuery,
    path: readonly FilterReference[],
  ): Promise<void> {
    const rows = await this.run<BitmapLookupRow>(
      compileLookup(tables, query, path),
    );
    const missing = firstUnknownSlug(query, path, rows);

    if (missing !== undefined) {
      throw new UnknownSlugError(missing);
    }
  }

  // 🌎 Public Methods

  /**
   * One page of headings the path opens, ordered by `query.sort`; ignores `position.sort`.
   * @throws UnknownSlugError, or RangeError for a bad page.
   */
  public async level(
    tables: BitmapTables,
    query: BitmapQuery,
    position: BitmapPosition,
  ): Promise<BitmapLevel> {
    const statement = compileLevel(tables, query, position);

    await this.verify(tables, query, position.path);

    if (position.path.length >= query.levels.length) {
      return { headings: [], total: 0 };
    }

    const rows = await this.run<BitmapLevelRow>(statement);

    return {
      headings: rows.flatMap(({ group_slug, heading_count, measures, slug }) =>
        group_slug === null || heading_count === null || slug === null
          ? []
          : [
              {
                count: Number(heading_count),
                filter: { group: group_slug, slug },
                measures: Object.fromEntries(
                  Object.entries(measures ?? {}).map(([name, value]) => [
                    name,
                    value === null ? null : Number(value),
                  ]),
                ),
              },
            ],
      ),
      total: Number(rows[0]?.total ?? 0),
    };
  }

  /**
   * One page of member keys, ordered by `position.sort`; ignores `query.sort`.
   * @throws UnknownSlugError, or RangeError for a bad page.
   */
  public async members(
    tables: BitmapTables,
    query: BitmapQuery,
    position: BitmapPosition,
  ): Promise<BitmapMembers> {
    const statement = compileMembers(tables, query, position);

    await this.verify(tables, query, position.path);

    const rows = await this.run<BitmapMemberRow>(statement);

    return {
      members: rows.flatMap(({ member_key }) =>
        member_key === null ? [] : [BigInt(member_key)],
      ),
      total: Number(rows[0]?.total ?? 0),
    };
  }
}
