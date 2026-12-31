import { Injectable } from "@nestjs/common";

import type {
  QuerySqlGroupingQuery,
  QuerySqlMeasure,
  QuerySqlPaginationQuery,
  QuerySqlSortTerm,
} from "../../query-sql.types";
import type {
  SelectedSql,
  SelectingContext,
} from "./query-sql-selecting.types";

/**
 * Writes what a query reads of its records: their columns, and the measures and
 * metrics of their groups.
 */
@Injectable()
export class QuerySqlSelectingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A measure's aggregate of a term. */
  private aggregateSql({ aggregate }: QuerySqlMeasure, term: string): string {
    return aggregate === "count-distinct"
      ? `count(distinct ${term})`
      : `${aggregate}(${term})`;
  }

  // 🌎 Public Methods

  /**
   * The metrics' measures, each once by name.
   * @throws Error for two measures of one name.
   */
  public collectMeasures(
    metrics: QuerySqlGroupingQuery["metrics"] = [],
  ): QuerySqlMeasure[] {
    const named = new Map<string, QuerySqlMeasure>();
    for (const measure of metrics.flatMap((metric) => metric.measures)) {
      const first = named.get(measure.name) ?? measure;
      if (first.aggregate !== measure.aggregate || first.sql !== measure.sql) {
        throw new Error(`Two measures are named ${measure.name}.`);
      }
      named.set(measure.name, measure);
    }

    return [...named.values()];
  }

  /**
   * What "sorting" selects, the sort keys' names there, and the final select's
   * reading of the query's own columns and properties, with their joins.
   */
  public compileColumns(
    sorted: readonly QuerySqlSortTerm[],
    own: QuerySqlPaginationQuery["columns"],
    { binder, id, shown }: SelectingContext,
  ): SelectedSql {
    // Each a term and its name in "sorting".
    const selected: [string, string][] = [[id, `"id"`]];
    const keys = sorted.map(({ direction, field, term }) => {
      // The id is selected already, and a copy of it costs a scan.
      const name = term === id ? `"id"` : `"key_${String(selected.length)}"`;
      if (term !== id) selected.push([term, name]);

      return { direction, field, name };
    });
    /** A term's name in "sorting", which selects it once. */
    const nameOf = (term: string): string => {
      const known = selected.find(([other]) => other === term)?.[1];
      const name = known ?? `"column_${String(selected.length)}"`;
      if (known === undefined) selected.push([term, name]);

      return name;
    };
    const read = Object.entries(own ?? {}).map(
      ([column, termOf]) => `, s.${nameOf(termOf(binder))} as "${column}"`,
    );
    // Entities are read for the page alone, by the slugs "sorting" holds.
    const joins = shown.map(({ columns, heading, joinOn }) => {
      read.push(
        ...[...columns].map(([slug, term]) => `, ${term} as "${slug}"`),
      );

      const name = `s.${nameOf(heading)}`;

      return joinOn(
        name,
        `select ${name} from "pages" as p join "sorting" as s on s."id" = p."id" and s."path" = p."path"`,
      );
    });

    return {
      columns: selected.map(([term, name]) => `${term} as ${name}`),
      joins,
      keys,
      read,
    };
  }

  /** Each measure over the records, as its name. */
  public compileMeasures(measures: readonly QuerySqlMeasure[]): string[] {
    return measures.map(
      (measure) =>
        `${this.aggregateSql(measure, measure.sql)} as "${measure.name}"`,
    );
  }

  /**
   * Each measure over `source`'s column of its name, as a double; a distinct
   * count, which does not add up, over its term's key.
   */
  public compileMeasureTotals(
    measures: readonly QuerySqlMeasure[],
    source: string,
    keyOf: (term: string) => string,
  ): string[] {
    return measures.map((measure) => {
      const { aggregate, name, sql } = measure;
      const column = aggregate === "count-distinct" ? keyOf(sql) : `"${name}"`;

      return `${this.aggregateSql(measure, `${source}.${column}`)}::double precision as "${name}"`;
    });
  }

  /** Each metric's formula over its measures, by slug. */
  public compileMetrics(
    metrics: QuerySqlGroupingQuery["metrics"] = [],
  ): Map<string, string> {
    return new Map(
      metrics.map(({ slug, sql }) => [
        slug,
        `(${sql})::double precision as "${slug}"`,
      ]),
    );
  }
}
