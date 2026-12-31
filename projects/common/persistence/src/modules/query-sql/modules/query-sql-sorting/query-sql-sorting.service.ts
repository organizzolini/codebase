import { Injectable } from "@nestjs/common";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlMap,
  QuerySqlPaginationQuery,
  QuerySqlSortTerm,
  QuerySqlStorage,
} from "../../query-sql.types";
import type { SortingContext } from "./query-sql-sorting.types";

/**
 * Writes what records are sorted by, over a project's attribute map.
 */
@Injectable()
export class QuerySqlSortingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The term of a storage holding one key, undefined for one without. */
  private keyOf(
    storage: Exclude<QuerySqlStorage, { kind: "flags" | "link" }>,
    binder: QuerySqlBinder,
  ): string | undefined {
    if (storage.kind === "column") {
      // Text sorts by its bytes, as DuckDB does, on either database.
      return storage.type === "text"
        ? `${storage.sql} collate "C"`
        : storage.sql;
    }
    if (storage.kind === "number") return binder.numberOf(storage);

    // A property is reached by joining its entity, not by a term.
    return storage.kind === "custom" ? storage.sortKey?.(binder) : undefined;
  }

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
    const places: string[] = [];
    for (const [place, slug] of storage.values.entries()) {
      places.push(`when ${storage.columnOf(slug)} then ${String(place)}`);
    }

    return `case ${places.join(" ")} end`;
  }

  // 🌎 Public Methods

  /**
   * The term sorting a map's records, null for no value.
   * @throws RangeError for an unknown or unsortable field.
   */
  public compileSort(
    field: string,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): string {
    const storage = map.read(field);
    if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);
    if (storage.kind !== "flags" && storage.kind !== "link") {
      const key = this.keyOf(storage, binder);
      if (key !== undefined) return key;

      throw new RangeError(`${field} cannot be sorted by.`);
    }

    return this.placeTerm(storage, binder);
  }

  /**
   * Each sorting facet's term, then the map's ties.
   * @throws RangeError for a field that cannot be sorted by.
   */
  public compileSorting(
    sorting: QuerySqlPaginationQuery["sorting"],
    { binder, map, properties }: SortingContext,
  ): QuerySqlSortTerm[] {
    return [
      ...(sorting ?? []).map(({ field, order }) => ({
        direction: order === "ascending" ? ("asc" as const) : ("desc" as const),
        field,
        term: properties?.get(field) ?? this.compileSort(field, map, binder),
      })),
      ...map.ties.map((term) => ({
        direction: "asc" as const,
        field: undefined,
        term,
      })),
    ];
  }
}
