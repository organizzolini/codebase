import { Injectable } from "@nestjs/common";

import { BUCKETS, FIELDS, TAGS } from "@codebase/enumerrans-core";

import { metricsOf } from "../../../levels/levels.utilities";
import { notFound } from "../../../requests/requests.utilities";
import { OTHER } from "../filtering-sql/filtering-sql.constants";
import { FilteringSqlService } from "../filtering-sql/filtering-sql.service";
import { childrenOf } from "../filtering-sql/filtering-sql.utilities";

import {
  bucketKeyOf,
  bucketRankSql,
  bucketSlugSql,
  columnOf,
  columnsOf,
  isFractional,
  measureSql,
  measuresReadBy,
  metricSql,
} from "./grouping-sql.utilities";

import type { MetricDefinition } from "../../../levels/levels.types";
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
   * A branch's children, or chosen tags of any depth, joined once on their
   * filter conditions; undefined when none may be a heading.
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
      condition: this.filteringSqlService.branchCondition(branch, slug),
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

    return {
      columns: columnsOf(cases.join(" ")),
      from: `from "filtering" as n join (values ${values.join(", ")}) as h("slug", "rank") on case h."slug" ${cases.join(" ")} end`,
      groupBy: `g."slug", g."rank"`,
      keys: `h."slug", h."rank"`,
      slug: `g."slug"`,
      where: "",
    };
  }

  /** Each number's bucket start, computed. */
  private bucketHeadings(
    bucket: BucketDefinition,
    chosen: readonly string[],
    parameters: unknown[],
  ): HeadingsSql {
    const picked = chosen.map((start) => {
      const key = bucketKeyOf(bucket, start);

      return key === null
        ? `g."rank" is null`
        : `g."rank" = $${String(parameters.push(key))}::text::bigint`;
    });

    return {
      columns: isFractional(bucket)
        ? ["abundancy_numerator", "abundancy_denominator"]
        : [columnOf(bucket)],
      from: `from "filtering" as n`,
      groupBy: `g."rank"`,
      keys: `${bucketRankSql(bucket)} as "rank"`,
      slug: bucketSlugSql(bucket),
      where: picked.length === 0 ? "" : ` where ${picked.join(" or ")}`,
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

  /** The CTE bodies of the headings, measured for the metrics. */
  private sqlOf(
    headings: HeadingsSql,
    metrics: readonly MetricDefinition[],
  ): GroupingSql {
    const measures = measuresReadBy(metrics);
    const measured = measures.map(({ expression }) => String(expression));
    const selects = [
      headings.keys,
      ...measured.map((column) => `n."${column}"`),
    ];
    // `count` is every heading's own.
    const aggregates = [
      `${headings.slug} as "slug"`,
      `g."rank"`,
      `count(*)::integer as "count"`,
      ...measures.map((measure) => measureSql(measure)),
    ];

    return {
      columns: [...new Set([...headings.columns, ...measured])],
      grouping: `select ${selects.join(", ")} ${headings.from}`,
      measures: `select ${aggregates.join(", ")} from "grouping" as g${headings.where} group by ${headings.groupBy}`,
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
    this.filteringSqlService.compile(undefined, chosenHeadings);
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
