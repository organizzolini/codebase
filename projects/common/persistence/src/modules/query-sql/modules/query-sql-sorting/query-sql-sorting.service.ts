import { Injectable } from "@nestjs/common";

import { QuerySqlFilteringService } from "../query-sql-filtering/query-sql-filtering.service";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlMap,
  QuerySqlPaginationQuery,
  QuerySqlSortTerm,
  QuerySqlStorage,
} from "../../query-sql.types";

/**
 * Writes what records are sorted by, over a project's attribute map.
 */
@Injectable()
export class QuerySqlSortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The place of the first value a record holds, in menu order. */
  private placeTerm(
    storage: Extract<QuerySqlStorage, { kind: "flags" | "link" }>,
    binder: QuerySqlBinder,
  ): string {
    if (storage.kind === "link") {
      const { idsOf, table, values } = storage;
      const places = values.flatMap((slug, place) =>
        idsOf(slug).map((id): [string, number] => [id, place]),
      );

      // Reversed, so an id two values share keeps its first place.
      return binder.least(table, new Map(places.toReversed()));
    }
    const places = storage.values.map((slug, place) => {
      const held = this.querySqlFilteringService.compileValueHeading(slug, {
        binder,
        storage,
      });

      return `when ${held} then ${String(place)}`;
    });

    return `case ${places.join(" ")} end`;
  }

  /** The term records are sorted by, null for a record with no value. */
  private sortTerm(
    field: string,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): string {
    const storage = map.read(field);
    if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);
    if (storage.kind === "column") {
      // Text sorts by its bytes, as DuckDB does, on either database.
      return storage.type === "text"
        ? `${storage.sql} collate "C"`
        : storage.sql;
    }
    if (storage.kind === "custom") {
      const key = storage.sortKey?.(binder);
      if (key !== undefined) return key;

      throw new RangeError(`${field} cannot be sorted by.`);
    }
    if (storage.kind === "number") return binder.numberOf(storage);

    return this.placeTerm(storage, binder);
  }

  // 🌎 Public Methods

  /**
   * Each sorting facet's term, then the map's ties.
   * @throws RangeError for a field that cannot be sorted by.
   */
  public compileSorting(
    sorting: QuerySqlPaginationQuery["sorting"],
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): QuerySqlSortTerm[] {
    return [
      ...(sorting ?? []).map(({ field, order }) => ({
        direction: order === "ascending" ? ("asc" as const) : ("desc" as const),
        field,
        term: this.sortTerm(field, map, binder),
      })),
      ...map.ties.map((term) => ({
        direction: "asc" as const,
        field: undefined,
        term,
      })),
    ];
  }
}
