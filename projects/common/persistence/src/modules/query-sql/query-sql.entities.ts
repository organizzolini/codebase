import { QUERY_SQL_BITS_PER_COLUMN } from "./query-sql.constants";

import type {
  QuerySqlLinksColumn,
  QuerySqlLinkTable,
  QuerySqlStorage,
  QuerySqlType,
} from "./query-sql.types";

// 🔏 Private Classes

/** What a statement reads of one link table, all of it in one pass. */
class QuerySqlLinks {
  constructor(
    private readonly table: QuerySqlLinkTable,
    private readonly name: string,
  ) {}

  /** Each question's ids, asked as a bit of a column. */
  private readonly held = new Map<string, readonly string[]>();

  /** Each question's ids, with a number each. */
  private readonly numbered = new Map<string, ReadonlyMap<string, number>>();

  /** The place of a question among those asked, once each. */
  private placeOf<Asked>(
    questions: Map<string, Asked>,
    asked: Asked,
    key: string,
  ): number {
    if (!questions.has(key)) questions.set(key, asked);

    return [...questions.keys()].indexOf(key);
  }

  /** The pass's columns, each with its aggregate and its cell of an id. */
  private get columns(): QuerySqlLinksColumn[] {
    const columns: QuerySqlLinksColumn[] = [];
    const held = [...this.held.values()];

    for (let at = 0; at < held.length; at += QUERY_SQL_BITS_PER_COLUMN) {
      const bits = new Map<string, bigint>();
      const asked = held.slice(at, at + QUERY_SQL_BITS_PER_COLUMN);
      for (const [place, ids] of asked.entries()) {
        for (const id of ids) {
          bits.set(id, (bits.get(id) ?? 0n) | (1n << BigInt(place)));
        }
      }
      const name = `"bits_${String(at / QUERY_SQL_BITS_PER_COLUMN)}"`;
      columns.push({ aggregate: "bit_or", cells: bits, name, type: "bigint" });
    }
    for (const [at, cells] of [...this.numbered.values()].entries()) {
      const name = `"number_${String(at)}"`;
      columns.push({ aggregate: "min", cells, name, type: "double precision" });
    }

    return columns;
  }

  /** Whether a record holds any of the ids, null for one with no links read. */
  public holds(ids: readonly string[]): string {
    const place = this.placeOf(this.held, ids, ids.toSorted().join(" "));
    const bit = 1n << BigInt(place % QUERY_SQL_BITS_PER_COLUMN);
    const column = Math.floor(place / QUERY_SQL_BITS_PER_COLUMN);

    // A bit each: a column each is several times slower, and fills the memory.
    return `(${this.name}."bits_${String(column)}" & ${String(bit)}) <> 0`;
  }

  /** The pass, joined to a record's `id`. */
  public join(id: string, binder: QuerySqlBinder): string {
    const { item, table, type, value } = this.table;
    const { columns } = this;
    const names = columns.map(({ name }) => name).join(", ");
    const reads = columns.map(
      ({ aggregate, name }) => `${aggregate}(h.${name}) as ${name}`,
    );
    const ids = new Set(columns.flatMap(({ cells }) => [...cells.keys()]));
    const bound = [...ids].map((held) => binder.bind(held, type));
    const rows = [...ids].map((held, at) => {
      const cells = columns.map(
        (column) => `${String(column.cells.get(held) ?? null)}::${column.type}`,
      );

      return `(${[bound[at], ...cells].join(", ")})`;
    });

    return ` left join (select "linked".${item} as "item", ${reads.join(", ")} from ${table} as "linked" join (values ${rows.join(", ")}) as h("id", ${names}) on h."id" = "linked".${value} where "linked".${value} in (${bound.join(", ")}) group by 1) as ${this.name} on ${this.name}."item" = ${id}`;
  }

  /** The least number of those a record holds, null for none. */
  public least(numbers: ReadonlyMap<string, number>): string {
    const key = JSON.stringify([...numbers]);

    return `${this.name}."number_${String(this.placeOf(this.numbered, numbers, key))}"`;
  }
}

// 🌎 Public Classes

/**
 * Binds one statement's values and collects its common table expressions, each
 * only once.
 */
export class QuerySqlBinder {
  private readonly passes = new Map<string, QuerySqlLinks>();
  private readonly placeholders = new Map<string, string>();
  private readonly tables = new Map<string, string>();
  private readonly values: (number | string)[] = [];

  /** What the statement reads of a link table. */
  private linksOf(table: QuerySqlLinkTable): QuerySqlLinks {
    const links =
      this.passes.get(table.table) ??
      new QuerySqlLinks(table, `held_${String(this.passes.size + 1)}`);
    this.passes.set(table.table, links);

    return links;
  }

  /** The common table expressions, in the order they were added. */
  public get expressions(): readonly string[] {
    return [...this.tables].map(([sql, name]) => `${name} as (${sql})`);
  }

  /** What `AnalyticalIngestService.query` is given beside the statement. */
  public get parameters(): readonly unknown[] {
    return this.values;
  }

  /** The placeholder of a value, the same one for the same value and type. */
  public bind(value: number | string, type: QuerySqlType): string {
    const key = `${type}:${String(value)}`;
    let placeholder = this.placeholders.get(key);
    if (placeholder === undefined) {
      // pg_duckdb loses a parameter's type unless it is cast from text.
      const cast = type === "text" ? "" : `::${type}`;
      placeholder = `$${String(this.values.push(value))}::text${cast}`;
      this.placeholders.set(key, placeholder);
    }

    return placeholder;
  }

  /**
   * Whether a record holds any of the ids in a link table, null for one holding
   * nothing read; read by `joins`.
   */
  public holds(table: QuerySqlLinkTable, ids: readonly string[]): string {
    return ids.length === 0 ? "false" : this.linksOf(table).holds(ids);
  }

  /**
   * What follows the records' `from`, once every condition and term is written:
   * one pass over each link table, joined to a record's `id`.
   */
  public joins(id: string): string {
    return [...this.passes.values()]
      .map((links) => links.join(id, this))
      .join("");
  }

  /**
   * The least number of the ids a record holds in a link table, null for none;
   * read by `joins`.
   */
  public least(
    table: QuerySqlLinkTable,
    numbers: ReadonlyMap<string, number>,
  ): string {
    return numbers.size === 0
      ? "null::double precision"
      : this.linksOf(table).least(numbers);
  }

  /** A binder for a subquery: this one's values, but links joined there. */
  public nested(): QuerySqlBinder {
    return new QuerySqlNestedBinder(this);
  }

  /** The number a record's link stands for, or that of holding none. */
  public numberOf({
    absent,
    numbers,
    table,
  }: Extract<QuerySqlStorage, { kind: "number" }>): string {
    return `coalesce(${this.least(table, numbers)}, ${String(absent)})`;
  }

  /** The quoted name of a common table expression. */
  public with(sql: string): string {
    const name =
      this.tables.get(sql) ?? `"common_${String(this.tables.size + 1)}"`;
    this.tables.set(sql, name);

    return name;
  }
}

// 🔏 Private Classes

/** Binds a subquery's values in its statement, keeping its links apart. */
class QuerySqlNestedBinder extends QuerySqlBinder {
  constructor(private readonly statement: QuerySqlBinder) {
    super();
  }

  /** The statement's common table expressions. */
  public override get expressions(): readonly string[] {
    return this.statement.expressions;
  }

  /** The statement's parameters. */
  public override get parameters(): readonly unknown[] {
    return this.statement.parameters;
  }

  /** The placeholder of a value in the statement. */
  public override bind(value: number | string, type: QuerySqlType): string {
    return this.statement.bind(value, type);
  }

  /** The quoted name of one of the statement's common table expressions. */
  public override with(sql: string): string {
    return this.statement.with(sql);
  }
}
