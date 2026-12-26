import type { QuerySqlType } from "./query-sql.types";

// 🌎 Public Classes

/**
 * Binds one statement's values and collects its common table expressions, each
 * only once.
 */
export class QuerySqlBinder {
  private readonly placeholders = new Map<string, string>();
  private readonly tables = new Map<string, string>();
  private readonly values: (number | string)[] = [];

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

  /** The quoted name of a common table expression. */
  public with(sql: string): string {
    const name =
      this.tables.get(sql) ?? `"common_${String(this.tables.size + 1)}"`;
    this.tables.set(sql, name);

    return name;
  }
}
