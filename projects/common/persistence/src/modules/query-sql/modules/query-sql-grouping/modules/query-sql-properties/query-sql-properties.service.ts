import { Injectable } from "@nestjs/common";

import { QuerySqlSortingService } from "../../../query-sql-sorting/query-sql-sorting.service";

import { QUERY_SQL_FACET_COLUMNS } from "./query-sql-properties.constants";

import type { QuerySqlBinder } from "../../../../query-sql.entities";
import type {
  QuerySqlEntity,
  QuerySqlGroupingQuery,
  QuerySqlMap,
} from "../../../../query-sql.types";
import type { PropertiesSql } from "./query-sql-properties.types";

/**
 * Reads the properties of the entities a facet's headings stand for, to show and
 * to order by.
 */
@Injectable()
export class QuerySqlPropertiesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlSortingService: QuerySqlSortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each of a relation's headings beside the terms over its entity. */
  private describedSql(
    headings: string,
    { from, id: key }: QuerySqlMap["items"],
    selected: readonly (readonly [string, string])[],
  ): string {
    const slug = `(${key})::text`;
    const selects = [
      `${slug} as "slug"`,
      ...selected.map(([term, name]) => `${term} as ${name}`),
    ];
    const positions = selects.map((_select, index) => String(index + 1));
    const columns = ["h.*", ...selected.map(([, name]) => `e.${name}`)];

    // One row a key, so none repeats a heading; `other` alone has no rank.
    return `"described" as (select ${columns.join(", ")} from ${headings} as h left join (select distinct on (${slug}) ${selects.join(", ")} from ${from} where ${slug} in (select "slug" from ${headings}) order by ${positions.join(", ")}) as e on e."slug" = h."slug" and h."rank" is not null)`;
  }

  /** A property's values as text: none when all are null, else `''` for a null. */
  private propertyValues(slug: string, entity: QuerySqlEntity): string {
    const terms = entity.termsOf(slug);
    // The slug names a column, so only one the map knows reaches the statement.
    if (terms.length === 0) throw new RangeError(`Unknown property ${slug}.`);
    const missing = terms.map((term) => `(${term}) is null`).join(" and ");
    // An open side is empty, as filters write one.
    const values = terms
      .map((term) => `coalesce((${term})::text, '')`)
      .join(", ");

    return `case when ${missing} then array[]::text[] else array[${values}] end`;
  }

  /**
   * The properties shown, each once.
   * @throws Error for one named as another column.
   */
  private shownOf({
    metrics = [],
    properties = [],
  }: QuerySqlGroupingQuery): string[] {
    const shown = [...new Set(properties)];
    const named = new Set([
      ...QUERY_SQL_FACET_COLUMNS,
      ...metrics.map(({ slug }) => slug),
    ]);
    const repeated = shown.find((slug) => named.has(slug));
    if (repeated !== undefined) {
      throw new Error(`Two columns are named ${repeated}.`);
    }

    return shown;
  }

  // 🌎 Public Methods

  /**
   * The properties `query` shows and `sorted` orders by, if any.
   * @throws RangeError for no entity or property, Error for a repeated column.
   */
  public compileProperties(
    query: QuerySqlGroupingQuery,
    sorted: readonly string[],
    { binder, map }: { binder: QuerySqlBinder; map: QuerySqlMap },
  ): PropertiesSql | undefined {
    const shown = this.shownOf(query);
    if (shown.length + sorted.length === 0) return undefined;

    const entity = map.entityOf?.(query.field);
    if (entity === undefined) {
      throw new RangeError(`${query.field} has no properties.`);
    }

    // The entities as records, so that their properties sort as records do.
    const nested = binder.nested();
    const entities: QuerySqlMap = {
      items: { from: entity.from, id: entity.key },
      read: entity.read,
      ties: [entity.key],
    };
    const keys = new Map<string, string>();
    // Each a term over an entity and its name in "described".
    const selected: [string, string][] = [];
    for (const slug of new Set(sorted)) {
      const name = `"key_${String(keys.size + 1)}"`;
      keys.set(slug, name);
      selected.push([
        this.querySqlSortingService.compileSort(slug, entities, nested),
        name,
      ]);
    }
    for (const [index, slug] of shown.entries()) {
      selected.push([
        this.propertyValues(slug, entity),
        `"property_${String(index)}"`,
      ]);
    }

    return {
      columns: shown.map(
        (slug, index) => `p."property_${String(index)}" as "${slug}"`,
      ),
      describe: (headings) =>
        this.describedSql(
          headings,
          { from: `${entity.from}${nested.joins(entity.key)}`, id: entity.key },
          selected,
        ),
      keys,
      names: selected.map(([, name]) => name),
    };
  }
}
