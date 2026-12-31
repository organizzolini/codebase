import { Inject, Injectable } from "@nestjs/common";

import {
  QUERY_SQL_OTHER,
  QuerySqlFilteringService,
} from "@codebase/persistence";

import { QueryErrorsService } from "../../../../../../../queries/modules/query-errors/query-errors.service";

import {
  LIBRARY_COLUMNS,
  LIBRARY_ENTITIES,
  LIBRARY_TEXTS,
} from "./library-map.constants";

import type { LibraryColumn } from "./library-map.types";
import type {
  QuerySqlCondition,
  QuerySqlEntity,
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlStorage,
  QuerySqlType,
} from "@codebase/persistence";

/**
 * Says where the texts and each of their attributes are stored in DuckDB, for
 * the shared query builder.
 */
@Injectable()
export class LibraryMapService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(QueryErrorsService)
    private readonly queryErrorsService: QueryErrorsService,
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** The texts, and how each attribute is filtered, headed and sorted. */
  public readonly map: QuerySqlMap = {
    entityOf: (attribute) => this.entityOf(attribute),
    items: { from: LIBRARY_TEXTS, id: "texts.id" },
    read: (slug) =>
      LIBRARY_ENTITIES.get("author")?.columns.has(slug) &&
      !LIBRARY_COLUMNS.has(slug)
        ? { kind: "property", of: "author" }
        : this.storageOf(slug, LIBRARY_COLUMNS),
    ties: ["texts.title_sort_key", "texts.id"],
  };

  // 🔏 Private Methods

  /** Values by their slugs, headed in order: a key holds what sorts it too. */
  private categoryOf({
    slug,
    sort,
  }: Extract<LibraryColumn, { kind: "category" }>): QuerySqlStorage {
    const key = `case when ${slug} is not null then array[${sort}, ${slug}] end`;

    return {
      ...this.customOf("text", ({ operator, values }) => {
        const named = values.filter((value) => value !== QUERY_SQL_OTHER);
        const picked = { field: slug, operator, values: named };
        const held = { field: slug, operator: "any", values: [] } as const;

        return values.includes(QUERY_SQL_OTHER)
          ? { or: [{ condition: picked }, { not: { condition: held } }] }
          : { condition: picked };
      }),
      headings: () => key,
      slug: (heading) => `(${heading})[2]::text`,
      sortKey: () => key,
    };
  }

  /** A storage whose conditions are written as others over plain columns. */
  private customOf(
    type: QuerySqlType,
    treeOf: (condition: QuerySqlCondition) => QuerySqlNode,
  ): Extract<QuerySqlStorage, { kind: "custom" }> {
    return {
      filter: async (condition, binder) =>
        this.querySqlFilteringService.compileFilter(
          treeOf(condition),
          { ...this.map, read: (sql) => ({ kind: "column", sql, type }) },
          binder,
        ),
      kind: "custom",
    };
  }

  /** The authors or the works, for the attribute they head. */
  private entityOf(attribute: string): QuerySqlEntity | undefined {
    const entity = LIBRARY_ENTITIES.get(attribute);

    return (
      entity && {
        from: entity.table,
        key: `${entity.table}.slug`,
        read: (slug) => this.storageOf(slug, entity.columns),
        termsOf: (slug) => this.shownOf(slug, entity.columns),
      }
    );
  }

  /** What an attribute shows, written as filters write it. */
  private shownOf(
    slug: string,
    columns: ReadonlyMap<string, LibraryColumn>,
  ): readonly string[] {
    const column = columns.get(slug);

    if (!column || column.kind === "search") return [];
    if (column.kind === "category") return [column.slug];

    return column.kind === "years" ? [column.start, column.end] : [column.sql];
  }

  /** How an attribute is stored, undefined for an unknown one. */
  private storageOf(
    slug: string,
    columns: ReadonlyMap<string, LibraryColumn>,
  ): QuerySqlStorage | undefined {
    const column = columns.get(slug);

    if (!column) return undefined;
    if (column.kind === "category") return this.categoryOf(column);
    if (column.kind === "years") return this.yearsOf(column);
    if (column.kind === "number") {
      return { kind: "column", sql: column.sql, type: "bigint" };
    }
    if (column.kind === "text") {
      const storage = this.customOf("text", (condition) => ({
        condition: { ...condition, field: column.sql },
      }));

      return { ...storage, sortKey: () => column.sort };
    }

    // One term holds the whole text: words of two fields do not match.
    return this.customOf("text", ({ operator, values }) => {
      const trimmed = values.map((value) => value.trim());

      return {
        or: column.terms.map((field) => ({
          condition: { field, operator, values: trimmed },
        })),
      };
    });
  }

  /** A first and a last year: a range takes those that overlap it, both known. */
  private yearsOf({
    end,
    start,
  }: Extract<LibraryColumn, { kind: "years" }>): QuerySqlStorage {
    // A year alone sorts as both.
    const key = `case when coalesce(${start}, ${end}) is not null then array[coalesce(${start}, ${end}), coalesce(${end}, ${start})] end`;

    return {
      ...this.customOf("bigint", ({ field, operator, values }) => {
        const over = (
          year: string,
          bounds: readonly string[],
        ): QuerySqlNode => ({
          condition: { field: year, operator, values: bounds },
        });
        if (operator === "any") {
          if (values.length > 0) {
            throw this.queryErrorsService.badInput(
              `any of ${field} takes no exceptions.`,
            );
          }

          return { or: [over(start, []), over(end, [])] };
        }
        const [first = "", last = ""] = values;

        // An open side still asks that its year is known.
        return { and: [over(end, [first, ""]), over(start, ["", last])] };
      }),
      sortKey: () => key,
    };
  }

  // 🌎 Public Methods

  /**
   * The terms an attribute of a text shows, two for years: none for a property, which a page reads from its entity.
   */
  public termsOf(slug: string): readonly string[] {
    return this.shownOf(slug, LIBRARY_COLUMNS);
  }
}
