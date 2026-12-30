import { Injectable } from "@nestjs/common";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlGroupingQuery,
  QuerySqlMeasure,
  QuerySqlPaginationQuery,
  QuerySqlSortKey,
  QuerySqlSortTerm,
} from "../../query-sql.types";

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
   * reading of the query's own columns.
   */
  public compileColumns(
    sorted: readonly QuerySqlSortTerm[],
    own: QuerySqlPaginationQuery["columns"],
    { binder, id }: { binder: QuerySqlBinder; id: string },
  ): { columns: string[]; keys: QuerySqlSortKey[]; read: string[] } {
    // Each a term and its name in "sorting".
    const selected: [string, string][] = [[id, `"id"`]];
    const keys = sorted.map(({ direction, field, term }) => {
      // The id is selected already, and a copy of it costs a scan.
      const name = term === id ? `"id"` : `"key_${String(selected.length)}"`;
      if (term !== id) selected.push([term, name]);

      return { direction, field, name };
    });
    const read = Object.entries(own ?? {}).map(([column, termOf]) => {
      const term = termOf(binder);
      let name = selected.find(([other]) => other === term)?.[1];
      if (name === undefined) {
        name = `"column_${String(selected.length)}"`;
        selected.push([term, name]);
      }

      return `, s.${name} as "${column}"`;
    });

    return {
      columns: selected.map(([term, name]) => `${term} as ${name}`),
      keys,
      read,
    };
  }

  /** Each measure over the records, as its name. */
  public compileMeasures(measures: readonly QuerySqlMeasure[]): string[] {
    return measures.map(
      ({ aggregate, name, sql }) => `${aggregate}(${sql}) as "${name}"`,
    );
  }

  /** Each measure over `source`'s column of its name, as a double. */
  public compileMeasureTotals(
    measures: readonly QuerySqlMeasure[],
    source: string,
  ): string[] {
    return measures.map(
      ({ aggregate, name }) =>
        `${aggregate}(${source}."${name}")::double precision as "${name}"`,
    );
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
