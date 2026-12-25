import { Injectable } from "@nestjs/common";

import { SortOrder } from "@codebase/interface";

import { MEANDER_COLUMNS, TIE_COLUMNS } from "./sorting-sql.constants";

import type { SqlStatement } from "../query-lookup/query-lookup.types";
import type { PageInput, SortKey, SortPlan } from "./sorting-sql.types";

/**
 * Compiles one page of the meanders kept, in the query's order, then `rows`,
 * `columns` and Code, a missing number as 0, on Postgres and DuckDB.
 */
@Injectable()
export class SortingSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // Not joined to "picked": a broad filter ran out of DuckDB memory that way.
  /** The numbers each meander holds of the keys, in one scan. */
  private numbersSql(
    parameters: unknown[],
    keys: ReadonlyMap<string, SortKey>,
  ): string {
    const columns: string[] = [];
    const fields: string[] = [];

    for (const [name, { field }] of keys) {
      const own = `"option".parent_id = $${String(parameters.push(field.id))}`;
      fields.push(own);
      columns.push(`max("option"."value") filter (where ${own}) as ${name}`);
    }

    return `select "link".meander_id as "id", ${columns.join(", ")} from meander_attributes as "link" inner join attributes as "option" on "option".id = "link".attribute_id where ${fields.join(" or ")} group by "link".meander_id`;
  }

  /** What the keys read, and the direction of every column to order by. */
  private plan(parameters: unknown[], keys: readonly SortKey[]): SortPlan {
    const columns = [`"meander".id`, `"rows"`, `"columns"`, "code"];
    const terms = new Map<string, string>();
    const read = new Map<string, SortKey>();

    // A field sorted again cannot reorder what its first level left tied.
    const first = keys.filter(
      ({ field }, index) =>
        keys.findIndex((key) => key.field.id === field.id) === index,
    );

    for (const [index, key] of first.entries()) {
      const column = MEANDER_COLUMNS.get(key.field.slug);
      const name = column ?? `"key${String(index)}"`;

      terms.set(name, key.order === SortOrder.DESCENDING ? "desc" : "asc");
      if (column !== undefined) continue;

      read.set(name, key);
      columns.push(`coalesce("numbers".${name}, 0) as ${name}`);
    }
    for (const column of TIE_COLUMNS) {
      if (!terms.has(column)) terms.set(column, "asc");
    }

    if (read.size === 0) return { clauses: [], columns, join: "", terms };

    return {
      clauses: [`"numbers" as (${this.numbersSql(parameters, read)})`],
      columns,
      join: ` left join "numbers" on "numbers"."id" = "meander".id`,
      terms,
    };
  }

  // 🌎 Public Methods

  /**
   * A row per meander of the page, each with the `total`; a page past the
   * end is one row of the total alone.
   */
  public compile({ filtered, keys, page, size }: PageInput): SqlStatement {
    const parameters = [...filtered.parameters];
    const bind = (value: number): string =>
      `$${String(parameters.push(value))}::text::bigint`;
    const { clauses, columns, join, terms } = this.plan(parameters, keys);
    const order = [...terms].map(([name, way]) => `${name} ${way}`);
    const statements = [
      `"picked" as materialized (${filtered.sql})`,
      ...clauses,
      `"sorted" as (select ${columns.join(", ")} from "picked" inner join meanders as "meander" on "meander".id = "picked"."id"${join})`,
      `"page" as (select * from "sorted" order by ${[...order, "code"].join(", ")} limit ${bind(size)} offset ${bind((page - 1) * size)})`,
    ];

    return {
      parameters,
      sort: [
        ...[...terms].map(([name, way]) => `"page".${name} ${way}`),
        `"page".code`,
      ],
      sql: `with ${statements.join(",\n")}
select "counted"."total", "meander".id, "meander".code, "meander"."columns", "meander"."rows", "meander".repeats, "meander".lattice, "meander".is_hardcoded, "meander".symmetrical_codes
from (select count(*)::integer as "total" from "picked") as "counted"
left join "page" on true
left join meanders as "meander" on "meander".id = "page".id`,
    };
  }
}
