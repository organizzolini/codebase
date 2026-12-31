import { Injectable } from "@nestjs/common";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlHeadings,
  QuerySqlMap,
  QuerySqlStorage,
} from "../../query-sql.types";
import type {
  EntityContext,
  HeadingKey,
  QuerySqlEntities,
} from "./query-sql-entity.types";

/**
 * Writes the headings an attribute gives a record, and finds the entities they
 * stand for.
 */
@Injectable()
export class QuerySqlEntityService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A double's key as its slug: DuckDB writes a whole one as `2.0`, not `2`. */
  private numberKey(key: string): string {
    return String.raw`regexp_replace(${key}::text, '\.0$', '')`;
  }

  // 🌎 Public Methods

  /**
   * How a record's headings under an attribute are found.
   * @throws RangeError for an attribute without headings.
   */
  public compileHeadings(
    attribute: string,
    { binder, map }: EntityContext,
  ): QuerySqlHeadings {
    const storage = map.read(attribute);
    if (storage?.kind === "flags" && storage.values.length > 0) {
      const flags = storage.values.map(
        (value) =>
          [storage.columnOf(value), binder.bind(value, "text")] as const,
      );

      return { flags, kind: "flags" };
    }
    if (storage?.kind === "link") {
      const rows = this.compileLinkRows(storage, binder);
      const ids = storage.values.flatMap((slug) =>
        storage.idsOf(slug).map((id) => binder.bind(id, storage.table.type)),
      );
      if (rows.length > 0) {
        return { ids, kind: "link", rows, table: storage.table };
      }
    }
    // No values or ids, so no headings.
    if (storage?.kind === "flags" || storage?.kind === "link") {
      return { kind: "key", slug: "null::text" };
    }
    const { key, slug } = this.compileKey(attribute, storage, binder);

    return { kind: "key", slug: slug(`(${key})`) };
  }

  /**
   * The one key an attribute heads each record by, stored or a project's own.
   * @throws RangeError for a field without one.
   */
  public compileKey(
    field: string,
    storage: QuerySqlStorage | undefined,
    binder: QuerySqlBinder,
  ): HeadingKey {
    if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);

    if (storage.kind === "column") {
      return {
        // Text sorts by its bytes, as DuckDB does, on either database.
        collation: storage.type === "text" ? ` collate "C"` : "",
        key: storage.sql,
        slug:
          storage.type === "double precision"
            ? (key) => this.numberKey(key)
            : (key) => `${key}::text`,
      };
    }

    if (storage.kind === "number") {
      const { slug = (key: string) => this.numberKey(key) } = storage;

      return { collation: "", key: binder.numberOf(storage), slug };
    }

    const key =
      storage.kind === "custom" ? storage.headings?.(binder) : undefined;

    if (storage.kind !== "custom" || key === undefined) {
      throw new RangeError(`${field} cannot be grouped by.`);
    }

    return {
      collation: "",
      key,
      slug: storage.slug ?? ((text) => `${text}::text`),
    };
  }

  /** Each value's ids, with its slug and rank. */
  public compileLinkRows(
    { idsOf, table, values }: Extract<QuerySqlStorage, { kind: "link" }>,
    binder: QuerySqlBinder,
  ): string[] {
    const rows: string[] = [];
    for (const [index, slug] of values.entries()) {
      for (const id of idsOf(slug)) {
        // DuckDB types a bound text in a result only when cast.
        const bound = `${binder.bind(slug, "text")}::varchar`;
        rows.push(
          `(${binder.bind(id, table.type)}, ${bound}, ${String(index)})`,
        );
      }
    }

    return rows;
  }

  /**
   * The entities an attribute's headings stand for.
   * @throws RangeError for an attribute with none.
   */
  public entitiesOf(attribute: string, map: QuerySqlMap): QuerySqlEntities {
    const entity = map.entityOf?.(attribute);
    if (entity === undefined) {
      throw new RangeError(`${attribute} has no properties.`);
    }

    return {
      entity,
      records: {
        items: { from: entity.from, id: entity.key },
        read: entity.read,
        ties: [entity.key],
      },
    };
  }
}
