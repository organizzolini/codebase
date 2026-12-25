import { Injectable } from "@nestjs/common";

import { BUCKETS, childrenOf, FIELDS, TAGS } from "@codebase/enumerrans-core";

import { OTHER } from "../../../requests/requests.constants";
import { metricsOf, notFound } from "../../../requests/requests.utilities";
import { FilteringSqlService } from "../filtering-sql/filtering-sql.service";
import { columnOf } from "../filtering-sql/filtering-sql.utilities";

import {
  bucketKeyOf,
  bucketRankSql,
  bucketSlugSql,
  columnsOf,
  isFractional,
  measureSql,
  measuresReadBy,
  metricSql,
  sumSql,
} from "./grouping-sql.utilities";

import type { MetricDefinition } from "../../../requests/requests.types";
import type {
  GroupingRequest,
  GroupingSql,
  HeadingsSql,
} from "./grouping-sql.types";
import type { BucketDefinition } from "@codebase/enumerrans-core";

/**
 * Compiles one level of a grouping into the CTEs that key each number by its
 * headings and measure every heading, on Postgres and on DuckDB.
 */
@Injectable()
export class GroupingSqlService {
  // 🏗 Dependency Injection

  constructor(private readonly filteringSqlService: FilteringSqlService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A branch's children, or chosen tags of any depth, joined to numbers summed
   * by tag; undefined when none.
   */
  private branchHeadings(
    branch: string,
    chosen: readonly string[],
  ): HeadingsSql | undefined {
    const named = chosen.length === 0 ? [...childrenOf(branch), OTHER] : chosen;
    // Catalog rank, whatever the depth.
    const headings = [
      ...TAGS.filter(
        ({ isDisabled, slug }) => !isDisabled && named.includes(slug),
      ).map(({ slug }) => slug),
      ...(named.includes(OTHER) ? [OTHER] : []),
    ];
    if (headings.length === 0) return undefined;

    const matches = headings.map((slug) => ({
      condition: this.filteringSqlService.headingCondition(branch, slug),
      slug,
    }));
    // Tags are in catalog rank, and `other`, ranked null, comes last.
    const values = headings.map(
      (slug, index) =>
        `('${slug}', ${slug === OTHER ? "null::integer" : String(index)})`,
    );
    // A `case` costs a fifth less than an `or` of one comparison per child.
    const cases = matches.map(
      ({ condition, slug }) => `when '${slug}' then ${condition}`,
    );
    const columns = columnsOf(cases.join(" "));

    return {
      columns,
      from: `from "filtering" as n`,
      groupBy: `h."slug", h."rank"`,
      isSummed: true,
      keys: columns.map((column) => `n."${column}"`).join(", "),
      narrowing: `join (values ${values.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end`,
      slug: `h."slug"`,
    };
  }

  /**
   * Each number's bucket start, computed. The chosen ones are joined, since a
   * condition on them runs for every number, 64 comparisons each.
   */
  private bucketHeadings(
    bucket: BucketDefinition,
    chosen: readonly string[],
    parameters: unknown[],
  ): HeadingsSql {
    // No rank is negative, so `other`, which has none, joins as -1.
    const picked = [...new Set(chosen)].map((heading) => {
      const key = bucketKeyOf(bucket, heading) ?? -1;

      return `($${String(parameters.push(key))}::text::bigint)`;
    });
    const join = `join (values ${picked.join(", ")}) as c("rank") on c."rank" = coalesce(g."rank", -1)`;

    return {
      columns: isFractional(bucket)
        ? ["abundancy_numerator", "abundancy_denominator"]
        : [columnOf(bucket)],
      from: `from "filtering" as n`,
      groupBy: `g."rank"`,
      isSummed: false,
      keys: `${bucketRankSql(bucket)} as "rank"`,
      narrowing: picked.length === 0 ? "" : join,
      slug: bucketSlugSql(bucket),
    };
  }

  /** The level's headings, limited to its own chosen ones. */
  private headingsFor({
    chosenHeadings,
    level,
    parameters,
  }: GroupingRequest): HeadingsSql | undefined {
    const chosen = chosenHeadings
      .filter((heading) => heading.startsWith(`${level}/`))
      .map((heading) => heading.slice(level.length + 1));
    const bucket = BUCKETS.find(({ slug }) => slug === level);

    return bucket === undefined
      ? this.branchHeadings(level, chosen)
      : this.bucketHeadings(bucket, chosen, parameters);
  }

  /** The CTE of the metrics over `measures`. */
  private metricsSql(metrics: readonly MetricDefinition[]): string {
    const formulas = metrics.map(
      ({ expression, slug }) => `${metricSql(expression)} as "${slug}"`,
    );

    return `select "slug", "rank", "count", ${formulas.join(", ")} from "measures"`;
  }

  /**
   * The CTE bodies of the headings, measured. A branch's rows are summed by tag
   * first, joining few rows.
   */
  private sqlOf(
    headings: HeadingsSql,
    metrics: readonly MetricDefinition[],
  ): GroupingSql {
    const { isSummed } = headings;
    const measures = measuresReadBy(metrics);
    const measured = measures.map(({ expression }) => String(expression));
    const selects = [
      headings.keys,
      ...(isSummed
        ? [
            `count(*) as "count"`,
            ...measures.map((measure) => sumSql(measure, "n")),
          ]
        : measured.map((column) => `n."${column}"`)),
    ];
    // `count` is every heading's own.
    const aggregates = [
      `${headings.slug} as "slug"`,
      isSummed ? `h."rank"` : `g."rank"`,
      `${isSummed ? `sum(n."count")` : `count(*)`}::integer as "count"`,
      ...measures.map((measure) => {
        const column = isSummed
          ? `n."${measure.slug}"`
          : `g."${String(measure.expression)}"`;

        return measureSql(measure, column);
      }),
    ];
    const grouped = isSummed ? ` group by ${headings.keys}` : "";
    const from = isSummed ? `"grouping" as n` : `"grouping" as g`;

    return {
      columns: [...new Set([...headings.columns, ...measured])],
      grouping: `select ${selects.join(", ")} ${headings.from}${grouped}`,
      items: isSummed
        ? `coalesce(sum("count"), 0)::integer`
        : "count(*)::integer",
      measures: `select ${aggregates.join(", ")} from ${from}${headings.narrowing ? ` ${headings.narrowing}` : ""} group by ${headings.groupBy}`,
      ...(metrics.length === 0 ? {} : { metrics: this.metricsSql(metrics) }),
    };
  }

  // 🌎 Public Methods

  /**
   * Refuses a level, chosen heading or metric the grouping cannot take.
   * @throws NOT_FOUND for an unknown slug, or RangeError for one not groupable.
   */
  public check(
    levels: readonly string[],
    chosenHeadings: readonly string[],
    metrics: readonly string[] = [],
  ): void {
    for (const level of levels) {
      const isBucket = BUCKETS.some(({ slug }) => slug === level);
      const tag = TAGS.find(({ slug }) => slug === level);
      if (isBucket || tag?.isGroupable === true) continue;

      if (tag !== undefined || FIELDS.some(({ slug }) => slug === level)) {
        throw new RangeError(`${level} cannot be grouped by.`);
      }
      throw notFound(level, "group");
    }

    // A chosen heading is one a path could open, so the same rules refuse it.
    this.filteringSqlService.checkHeadings(chosenHeadings);
    metricsOf(metrics);
  }

  /** A level's CTE bodies, or undefined when it can have no heading. */
  public compile(request: GroupingRequest): GroupingSql | undefined {
    const headings = this.headingsFor(request);

    return headings === undefined
      ? undefined
      : this.sqlOf(headings, metricsOf([...new Set(request.metrics)]));
  }
}
