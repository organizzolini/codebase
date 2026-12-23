import { Injectable } from "@nestjs/common";

import { childrenOf, TAGS } from "@codebase/enumerrans-core";

import { COUNT_SORT, VALUE_SORT } from "../requests/requests.constants";
import { fieldOf } from "../requests/requests.utilities";

import { FilteringSqlService } from "./modules/filtering-sql/filtering-sql.service";
import { tagColumnOf } from "./modules/filtering-sql/filtering-sql.utilities";
import { GroupingSqlService } from "./modules/grouping-sql/grouping-sql.service";
import { directionOf } from "./numbers-query.utilities";

import type {
  NumbersQueryRequest,
  NumbersSorting,
} from "../requests/requests.types";
import type { FilteringCondition } from "./modules/filtering-sql/filtering-sql.types";
import type { GroupingSql } from "./modules/grouping-sql/grouping-sql.types";
import type {
  LevelStatementInput,
  NumbersRelation,
  NumbersStatement,
  SortKey,
} from "./numbers-query.types";

/**
 * Compiles the numbers page's two statements, a level of headings and a page of
 * numbers, each running on Postgres and on DuckDB.
 */
@Injectable()
export class NumbersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly filteringSqlService: FilteringSqlService,
    private readonly groupingSqlService: GroupingSqlService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A level statement with no heading to group, and so no rows to read. */
  private emptyLevel(metrics: readonly string[]): NumbersStatement {
    const columns = [...new Set(metrics)].map(
      (slug) => `, null::double precision as "${slug}"`,
    );

    return {
      parameters: [],
      sql: `select 0 as "total", null::text as "slug", null::integer as "count"${columns.join("")}`,
    };
  }

  /** The `filtering` CTE of the numbers kept, with only the columns named. */
  private filteringSql(
    relation: NumbersRelation,
    columns: readonly string[],
    condition: string,
  ): string {
    const selected = columns.map((column) => `n."${column}"`);

    return `"filtering" as (select ${selected.join(", ")} from ${relation} as n where ${condition})`;
  }

  /** A level's own CTEs, and the last of them, which is paged. */
  private levelSql({ grouping, measures, metrics }: GroupingSql): {
    clauses: string[];
    source: string;
  } {
    const own = [`"grouping" as (${grouping})`, `"measures" as (${measures})`];

    return metrics === undefined
      ? { clauses: own, source: "measures" }
      : {
          clauses: [...own, `"metrics" as (${metrics})`],
          source: "metrics",
        };
  }

  /** The statement of the reached level's headings, paged. */
  private levelStatement(
    headings: GroupingSql,
    { condition, count, parameters, relation, request }: LevelStatementInput,
  ): NumbersStatement {
    const { metrics = [] } = request;
    // `other` has no rank, so it comes last under every sort.
    const key = count && `"key" ${directionOf(count)}`;
    const order = [`"rank" is null`, ...(key ? [key] : []), `"rank"`];
    const level = this.levelSql(headings);
    const clauses = [
      this.filteringSql(relation, headings.columns, condition),
      ...level.clauses,
      ...this.pageSql(request.page, {
        key: key && `s."count"`,
        order,
        parameters,
        source: level.source,
      }),
    ];
    const columns = ["slug", "count", ...new Set(metrics)].map(
      (column) => `p."${column}"`,
    );

    return {
      parameters,
      sql: `with ${clauses.join(",\n")}
select t."total", ${columns.join(", ")}
from (select count(*)::integer as "total" from "measures") as t
left join "pagination" as p on true
order by ${order.map((term) => `p.${term}`).join(", ")}`,
    };
  }

  /** `sorting` when the query sorts, and `pagination`, over the CTE `source`. */
  private pageSql(
    { limit, offset }: NumbersQueryRequest["page"],
    {
      key,
      order,
      parameters,
      source,
    }: {
      key: string | undefined;
      order: readonly string[];
      parameters: unknown[];
      source: string;
    },
  ): string[] {
    const bind = (value: number): string =>
      `$${String(parameters.push(value))}::text::bigint`;
    const sorting =
      key === undefined
        ? []
        : [`"sorting" as (select s.*, ${key} as "key" from "${source}" as s)`];
    const rows = key === undefined ? source : "sorting";

    return [
      ...sorting,
      `"pagination" as (select * from "${rows}" order by ${order.join(", ")} limit ${bind(limit)} offset ${bind(offset)})`,
    ];
  }

  /** The CTEs of the reached level, or undefined when it can have no heading. */
  private reachedLevelSql(
    { chosenHeadings = [], levels = [], path = [] }: NumbersQueryRequest,
    metrics: readonly string[],
    parameters: unknown[],
  ): GroupingSql | undefined {
    const level = levels[path.length];

    return level === undefined
      ? undefined
      : this.groupingSqlService.compile({
          chosenHeadings,
          level,
          metrics,
          parameters,
        });
  }

  /**
   * A query's condition and sorts, every slug it names checked.
   * @throws NOT_FOUND or RangeError.
   */
  private readRequest(
    request: NumbersQueryRequest,
    metrics: readonly string[],
  ): FilteringCondition & ReturnType<NumbersQueryService["sortsOf"]> {
    const { chosenHeadings = [], levels = [], path = [] } = request;
    const filtering = this.filteringSqlService.compile(request.filter, path);
    this.groupingSqlService.check(levels, chosenHeadings, metrics);

    return { ...filtering, ...this.sortsOf(request.sorting ?? []) };
  }

  /** What `sorting` orders numbers by; a sortable branch ranks the child carried. */
  private sortKey(field: string): SortKey {
    if (field === VALUE_SORT) return { columns: [], key: `s."value"` };

    if (TAGS.some((tag) => tag.slug === field && tag.isSortable)) {
      const columns = childrenOf(field).map((slug) => tagColumnOf(slug));
      const cases = columns.map(
        (column, index) => `when s."${column}" then ${String(index)}`,
      );

      return { columns, key: `case ${cases.join(" ")} end` };
    }

    const { column } = fieldOf(field);

    return { columns: [column], key: `s."${column}"` };
  }

  /**
   * The count level and the number level of a sorting.
   * @throws RangeError for two of either, or NOT_FOUND for an unknown field.
   */
  private sortsOf(sorting: readonly NumbersSorting[]): {
    count: NumbersSorting | undefined;
    number: (Pick<NumbersSorting, "order"> & SortKey) | undefined;
  } {
    const counts = sorting.filter(({ field }) => field === COUNT_SORT);
    const others = sorting.filter(({ field }) => field !== COUNT_SORT);

    if (counts.length > 1 || others.length > 1) {
      throw new RangeError(
        "A sorting takes at most one count level and one field level.",
      );
    }

    const [number] = others;

    return {
      count: counts[0],
      // A level ignores the number sort, but still refuses an unknown one.
      number:
        number === undefined
          ? undefined
          : { ...this.sortKey(number.field), order: number.order },
    };
  }

  // 🌎 Public Methods

  /**
   * A page of the reached level's headings: `total`, `slug`, `count`, metrics.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public compileLevel(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): NumbersStatement {
    const { metrics = [] } = request;
    const { condition, count, parameters } = this.readRequest(request, metrics);
    const headings = this.reachedLevelSql(request, metrics, parameters);
    if (headings === undefined) return this.emptyLevel(metrics);

    return this.levelStatement(headings, {
      condition,
      count,
      parameters,
      relation,
      request,
    });
  }

  /**
   * A page of the numbers kept: a `total` and `value` per row.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public compileNumbers(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): NumbersStatement {
    const { condition, number, parameters } = this.readRequest(request, []);
    const order = [
      ...(number ? [`"key" ${directionOf(number)} nulls last`] : []),
      `"value"`,
    ];
    const clauses = [
      this.filteringSql(
        relation,
        [...new Set(["value", ...(number?.columns ?? [])])],
        condition,
      ),
      ...this.pageSql(request.page, {
        key: number?.key,
        order,
        parameters,
        source: "filtering",
      }),
    ];

    return {
      parameters,
      sql: `with ${clauses.join(",\n")}
select t."total", p."value"::integer as "value"
from (select count(*)::integer as "total" from "filtering") as t
left join "pagination" as p on true
order by ${order.map((term) => `p.${term}`).join(", ")}`,
    };
  }
}
