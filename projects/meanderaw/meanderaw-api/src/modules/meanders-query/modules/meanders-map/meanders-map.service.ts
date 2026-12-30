import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";

import { MEANDER_COLUMNS, MEANDER_LINKS } from "./meanders-map.constants";

import type { AttributeCatalog } from "../query-lookup/query-lookup.types";
import type { QuerySqlMap, QuerySqlStorage } from "@codebase/persistence";

/**
 * Says where the meanders and each of their attributes are stored, for the
 * shared query builder, on Postgres and DuckDB.
 */
@Injectable()
export class MeandersMapService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A category, by the links to its values. */
  private categoryOf(
    id: string,
    { bySlug }: AttributeCatalog,
  ): QuerySqlStorage {
    const values = [...bySlug.values()].filter(
      ({ parentId }) => parentId === id,
    );
    const ids = new Map(values.map((value) => [value.slug, value.id]));

    return {
      idsOf: (slug) => {
        const held = ids.get(slug);
        if (held === undefined) throw new RangeError(`${slug} is not a value.`);

        return [held];
      },
      kind: "link",
      table: MEANDER_LINKS,
      values: [...ids.keys()],
    };
  }

  /** A number held by the links, 0 where no count of it is stored. */
  private numberOf(id: string, { numbers }: AttributeCatalog): QuerySqlStorage {
    return {
      absent: 0,
      kind: "number",
      numbers: numbers.get(id) ?? new Map<string, number>(),
      // As a heading's slug: no `.0`, and a dot written `-`.
      slug: (key) =>
        String.raw`replace(regexp_replace(${key}::text, '\.0$', ''), '.', '-')`,
      table: MEANDER_LINKS,
    };
  }

  /** How an attribute is stored, undefined for one there is not. */
  private storageOf(
    slug: string,
    catalog: AttributeCatalog,
  ): QuerySqlStorage | undefined {
    if (MEANDER_COLUMNS.includes(slug)) {
      return { kind: "column", sql: `"meander"."${slug}"`, type: "bigint" };
    }
    const attribute = catalog.bySlug.get(slug);
    if (attribute?.level !== "attribute") return undefined;

    return attribute.valueType === AttributeValueType.NUMBER
      ? this.numberOf(attribute.id, catalog)
      : this.categoryOf(attribute.id, catalog);
  }

  // 🌎 Public Methods

  /** The map of the attributes a query names, over the meanders. */
  public mapOf(catalog: AttributeCatalog): QuerySqlMap {
    return {
      items: { from: `meanders as "meander"`, id: `"meander".id` },
      read: (slug) => this.storageOf(slug, catalog),
      ties: [
        ...MEANDER_COLUMNS.map((column) => `"meander"."${column}"`),
        `"meander".code`,
      ],
    };
  }
}
