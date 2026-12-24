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

  /** What each key reads, and the direction of every column to order by. */
  private plan(parameters: unknown[], keys: readonly SortKey[]): SortPlan {
    const plan: SortPlan = {
      clauses: [],
      columns: [`"meander".id`, `"rows"`, `"columns"`, "code"],
      joins: [],
      terms: new Map(),
    };

    // A field sorted again cannot reorder what its first level left tied.
    const first = keys.filter(
      ({ field }, index) =>
        keys.findIndex((key) => key.field.id === field.id) === index,
    );

    for (const [index, key] of first.entries()) {
      const column = MEANDER_COLUMNS.get(key.field.slug);
      const name = column ?? `"key${String(index)}"`;

      plan.terms.set(name, key.order === SortOrder.DESCENDING ? "desc" : "asc");
      if (column !== undefined) continue;

      const source = `"values${String(index)}"`;
      plan.clauses.push(`${source} as (${this.valuesSql(parameters, key)})`);
      plan.columns.push(`coalesce(${source}."value", 0) as ${name}`);
      plan.joins.push(` left join ${source} on ${source}."id" = "meander".id`);
    }
    for (const column of TIE_COLUMNS) {
      if (!plan.terms.has(column)) plan.terms.set(column, "asc");
    }

    return plan;
  }

  /** The number each kept meander holds of a key's field. */
  private valuesSql(parameters: unknown[], { field }: SortKey): string {
    return `select "link".meander_id as "id", max("option"."value") as "value" from meander_attributes as "link" inner join attributes as "option" on "option".id = "link".attribute_id inner join "picked" on "picked"."id" = "link".meander_id where "option".parent_id = $${String(parameters.push(field.id))} group by "link".meander_id`;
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
    const { clauses, columns, joins, terms } = this.plan(parameters, keys);
    const order = [...terms].map(([name, way]) => `${name} ${way}`);
    const statements = [
      `"picked" as materialized (${filtered.sql})`,
      ...clauses,
      `"sorted" as (select ${columns.join(", ")} from "picked" inner join meanders as "meander" on "meander".id = "picked"."id"${joins.join("")})`,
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
