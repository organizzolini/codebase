import { Injectable } from "@nestjs/common";

import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";
import { QuerySqlSortingService } from "../query-sql-sorting/query-sql-sorting.service";

import {
  QUERY_SQL_FACET_COLUMNS,
  QUERY_SQL_PAGE_COLUMNS,
} from "./query-sql-properties.constants";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlEntity,
  QuerySqlGroupingQuery,
  QuerySqlMap,
  QuerySqlPaginationQuery,
} from "../../query-sql.types";
import type {
  EntityContext,
  QuerySqlEntities,
} from "../query-sql-entity/query-sql-entity.types";
import type { EntityJoin, PropertiesSql } from "./query-sql-properties.types";

/**
 * Reads the properties of the entities headings stand for, to show and to order
 * by, for a facet's headings and for records.
 */
@Injectable()
export class QuerySqlPropertiesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly querySqlEntityService: QuerySqlEntityService,
    private readonly querySqlSortingService: QuerySqlSortingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each of a relation's headings beside the terms over its entity. */
  private describedSql(
    headings: string,
    entity: QuerySqlEntity,
    selected: readonly (readonly [string, string])[],
  ): string {
    const columns = ["h.*", ...selected.map(([, name]) => `e.${name}`)];
    const listed = `select "slug" from ${headings}`;

    // `other` alone has no rank.
    return `"described" as (select ${columns.join(", ")} from ${headings} as h left join (${this.entitySql(entity, selected, listed)}) as e on e."slug" = h."slug" and h."rank" is not null)`;
  }

  /** Terms over an entity beside its `"slug"`, one row a key, of `listed`. */
  private entitySql(
    { from, key }: QuerySqlEntity,
    selected: readonly (readonly [string, string])[],
    listed?: string,
  ): string {
    const slug = `(${key})::text`;
    const selects = [
      `${slug} as "slug"`,
      ...selected.map(([term, name]) => `${term} as ${name}`),
    ];
    const where = listed === undefined ? "" : ` where ${slug} in (${listed})`;
    const positions = selects.map((_select, index) => String(index + 1));

    return `select distinct on (${slug}) ${selects.join(", ")} from ${from}${where} order by ${positions.join(", ")}`;
  }

  /** An attribute's entities joined to records, for terms over them by slug. */
  private joinOf(
    attribute: string,
    {
      entity,
      terms,
    }: { entity: QuerySqlEntity; terms: ReadonlyMap<string, string> },
    { binder, map }: EntityContext,
  ): EntityJoin {
    const { key, slug: slugOf } = this.querySqlEntityService.compileKey(
      attribute,
      map.read(attribute),
      binder,
    );
    const alias = `"entity_${attribute}"`;
    const columns = new Map<string, string>();
    const selected: [string, string][] = [];
    for (const [slug, term] of terms) {
      const name = `"property_${String(selected.length)}"`;
      columns.set(slug, `${alias}.${name}`);
      selected.push([term, name]);
    }

    return {
      columns,
      heading: slugOf(`(${key})`),
      joinOn: (heading, listed) =>
        ` left join (${this.entitySql(entity, selected, listed)}) as ${alias} on ${alias}."slug" = ${heading}`,
    };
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
  private shownOf(
    properties: readonly string[],
    columns: readonly string[],
  ): string[] {
    const shown = [...new Set(properties)];
    const repeated = shown.find((slug) => columns.includes(slug));
    if (repeated !== undefined) {
      throw new Error(`Two columns are named ${repeated}.`);
    }

    return shown;
  }

  /**
   * Records' properties by the attribute whose entity holds them.
   * @throws RangeError for a slug no record has one value of.
   */
  private slugsByAttribute(
    slugs: readonly string[],
    map: QuerySqlMap,
  ): [string, string[]][] {
    const groups = new Map<string, string[]>();
    for (const slug of new Set(slugs)) {
      const storage = map.read(slug);
      if (storage?.kind !== "property") {
        throw new RangeError(`${slug} is not a property.`);
      }
      const kind = map.read(storage.of)?.kind;
      if (kind === "flags" || kind === "link") {
        throw new RangeError(`${slug} has several values a record.`);
      }
      groups.set(storage.of, [...(groups.get(storage.of) ?? []), slug]);
    }

    return [...groups];
  }

  /** Sort terms by property, and the entity with the links they read. */
  private sortedEntity(
    { entity, records }: QuerySqlEntities,
    slugs: readonly string[],
    binder: QuerySqlBinder,
  ): { entity: QuerySqlEntity; terms: Map<string, string> } {
    const nested = binder.nested();
    const terms = new Map<string, string>();
    for (const slug of slugs) {
      terms.set(
        slug,
        this.querySqlSortingService.compileSort(slug, records, nested),
      );
    }
    // The joins hold only what is asked before, so they are written last.
    const from = `${entity.from}${nested.joins(entity.key)}`;

    return { entity: { ...entity, from }, terms };
  }

  // 🌎 Public Methods

  /**
   * The properties `query` shows and `sorted` orders by, if any.
   * @throws RangeError for no entity or property, Error for a repeated column.
   */
  public compileProperties(
    query: QuerySqlGroupingQuery,
    sorted: readonly string[],
    { binder, map }: EntityContext,
  ): PropertiesSql | undefined {
    const { field, metrics = [], properties = [] } = query;
    const shown = this.shownOf(properties, [
      ...QUERY_SQL_FACET_COLUMNS,
      ...metrics.map(({ slug }) => slug),
    ]);
    if (shown.length + sorted.length === 0) return undefined;

    const { entity, terms } = this.sortedEntity(
      this.querySqlEntityService.entitiesOf(field, map),
      [...new Set(sorted)],
      binder,
    );
    const keys = new Map<string, string>();
    // Each a term over an entity and its name in "described".
    const selected: [string, string][] = [];
    for (const [slug, term] of terms) {
      const name = `"key_${String(keys.size + 1)}"`;
      keys.set(slug, name);
      selected.push([term, name]);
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
      describe: (headings) => this.describedSql(headings, entity, selected),
      keys,
      names: selected.map(([, name]) => name),
    };
  }

  /**
   * The entities of the properties a page shows.
   * @throws RangeError for one without one value a record, Error for a repeated column.
   */
  public compileShown(
    { columns, properties = [] }: QuerySqlPaginationQuery,
    context: EntityContext,
  ): EntityJoin[] {
    const shown = this.shownOf(properties, [
      ...QUERY_SQL_PAGE_COLUMNS,
      ...Object.keys(columns ?? {}),
    ]);
    const joins: EntityJoin[] = [];
    for (const [attribute, slugs] of this.slugsByAttribute(
      shown,
      context.map,
    )) {
      const { entity } = this.querySqlEntityService.entitiesOf(
        attribute,
        context.map,
      );
      const terms = new Map<string, string>();
      for (const slug of slugs) {
        terms.set(slug, this.propertyValues(slug, entity));
      }
      joins.push(this.joinOf(attribute, { entity, terms }, context));
    }

    return joins;
  }

  /**
   * The entities of the properties among a page's sorts.
   * @throws RangeError for one without a sort key or one value a record.
   */
  public compileSorted(
    { sorting = [] }: QuerySqlPaginationQuery,
    context: EntityContext,
  ): EntityJoin[] {
    const { binder, map } = context;
    const sorted = sorting
      .map(({ field }) => field)
      .filter((field) => map.read(field)?.kind === "property");
    const joins: EntityJoin[] = [];
    for (const [attribute, slugs] of this.slugsByAttribute(sorted, map)) {
      const linked = this.sortedEntity(
        this.querySqlEntityService.entitiesOf(attribute, map),
        slugs,
        binder,
      );
      joins.push(this.joinOf(attribute, linked, context));
    }

    return joins;
  }
}
