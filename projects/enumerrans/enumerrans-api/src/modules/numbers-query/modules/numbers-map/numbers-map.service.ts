import { Injectable } from "@nestjs/common";

import {
  ATTRIBUTES,
  BELOW_ONE,
  BUCKETS,
  BucketsService,
  CARRIED_BRANCHES,
  childrenOf,
  MEASURES,
  POWER_OF_TEN_STARTS,
  TAGS,
} from "@codebase/enumerrans-core";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import { VALUE_SORT } from "../../../requests/requests.constants";
import { RequestsService } from "../../../requests/requests.service";
import { NumbersPagingService } from "../numbers-paging/numbers-paging.service";

import { FractionService } from "./modules/fraction/fraction.service";

import type {
  MeasureDefinition,
  MetricDefinition,
  MetricNode,
} from "../../../requests/requests.types";
import type { NumbersRelation } from "../../numbers-query.types";
import type { BucketBounds, BucketDefinition } from "@codebase/enumerrans-core";
import type {
  QuerySqlBinder,
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlMetric,
  QuerySqlStorage,
} from "@codebase/persistence";

/**
 * Says where the numbers and each of their attributes are stored, for the
 * shared query builder.
 */
@Injectable()
export class NumbersMapService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersPagingService: NumbersPagingService,
    private readonly bucketsService: BucketsService,
    private readonly fractionService: FractionService,
    private readonly requestsService: RequestsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Numbers in any of a bucket set's picked buckets, `other` being none. */
  private bucketSql(
    bucket: BucketDefinition,
    values: readonly string[],
    binder: QuerySqlBinder,
  ): string {
    const column = this.columnOf(bucket);
    const terms = values.map((value) => {
      if (value === QUERY_SQL_OTHER) return `n."${column}" is null`;

      const { end, start } = this.boundsAt(bucket, value);

      // A bucket stops short of its end.
      return this.fractionService.rangeSql(
        column,
        {
          end: String(end),
          isEndIncluded: false,
          isStartIncluded: true,
          start: start === undefined ? "" : String(start),
        },
        binder,
      );
    });

    return `(${terms.join(" or ")})`;
  }

  /**
   * `top` over `bottom`, rounded down. DuckDB's `/` divides no integers, and
   * pg_duckdb drops needless casts.
   */
  private dividedSql(top: string, bottom: string): string {
    return `((${top} - ${top} % ${bottom})::double precision / ${bottom})::bigint`;
  }

  /** A branch's children that may hold numbers, in rank order. */
  private enabledChildrenOf(branch: string): string[] {
    return childrenOf(branch).filter((child) => this.isEnabled(child));
  }

  /** Whether a bucket set's starts are tenths. */
  private isFractional(bucket: BucketDefinition): boolean {
    return this.requestsService.fieldOf(bucket.field).isFractional === true;
  }

  /** The slugs of the measures a metric's formula reads. */
  private measureSlugsOf(node: MetricNode): string[] {
    return node.kind === "measure"
      ? [node.measure]
      : node.operands.flatMap((operand) => this.measureSlugsOf(operand));
  }

  /** A number attribute's comparison, each through one exact range. */
  private numberSql(
    column: string,
    { operator, values }: Pick<QuerySqlCondition, "operator" | "values">,
    binder: QuerySqlBinder,
  ): string {
    const within = (
      start: string,
      end: string,
      [isStartIncluded, isEndIncluded] = [true, true],
    ): string =>
      this.fractionService.rangeSql(
        column,
        { end, isEndIncluded, isStartIncluded, start },
        binder,
      );
    // Built only where compared, so an unused value is never bound.
    const equal = (): string =>
      values.map((value) => within(value, value)).join(" or ");
    const [first = "", second = ""] = values;
    if (operator === "is") return `(${equal()})`;
    if (operator === "any") {
      const held = `n."${column}" is not null`;

      return values.length === 0 ? held : `(${held} and not (${equal()}))`;
    }
    if (operator === "between") return within(first, second);
    if (operator === "at-least") return within(first, "");
    if (operator === "greater-than") return within(first, "", [false, true]);
    if (operator === "at-most") return within("", first);

    return within("", first, [true, false]);
  }

  /**
   * An attribute's or a grouping step's storage. The `level` grouped by reads
   * the carried columns, which its headings share.
   */
  private storageOf(
    slug: string,
    level: string | undefined,
  ): QuerySqlStorage | undefined {
    const bucket = BUCKETS.find((candidate) => candidate.slug === slug);
    if (bucket !== undefined) return this.bucketStorage(bucket);
    if (slug === VALUE_SORT) return this.fieldStorage(VALUE_SORT);

    const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);
    if (attribute === undefined) return undefined;

    return "values" in attribute
      ? this.valuesStorage(slug, attribute.values, slug === level)
      : this.fieldStorage(this.requestsService.fieldOf(attribute.field).column);
  }

  // 🌎 Public Methods

  /** The bounds of the bucket at `start`. @throws RangeError when none starts there. */
  public boundsAt(bucket: BucketDefinition, start: string): BucketBounds {
    const bounds = this.bucketsService.bucketBoundsOf(bucket, start);
    if (bounds === undefined) {
      throw new RangeError(`No bucket of ${bucket.slug} starts at ${start}.`);
    }

    return bounds;
  }

  /** The rank of the bucket at `start`, as `bucketRankSql` computes it. */
  public bucketKeyOf(bucket: BucketDefinition, start: string): number {
    const bounds = this.boundsAt(bucket, start);

    // `below-1` has no start, and ranks 0.
    return Math.round(
      (bounds.start ?? 0) * (this.isFractional(bucket) ? 10 : 1),
    );
  }

  /** The start of a number `n`'s bucket, in tenths for a fraction. */
  public bucketRankSql(bucket: BucketDefinition): string {
    const column = `n."${this.columnOf(bucket)}"`;

    if (bucket.kind === "power-of-ten") {
      const cases = POWER_OF_TEN_STARTS.slice(1).map(
        (next, index) =>
          `when ${column} < ${String(next)} then ${String(POWER_OF_TEN_STARTS[index])}`,
      );

      return `(case when ${column} is null then null ${cases.join(" ")} else ${String(POWER_OF_TEN_STARTS.at(-1))} end)::bigint`;
    }
    if (!this.isFractional(bucket)) {
      return `(${column} - ${column} % ${String(bucket.width)})::bigint`;
    }

    const step = String(Math.round(bucket.width * 10));
    const steps = this.dividedSql(
      `(n."abundancy_numerator" * 10)`,
      `(n."abundancy_denominator" * ${step})`,
    );

    return `${steps} * ${step}`;
  }

  /** A rank's heading slug: its start as `bucketBoundsOf` accepts it, or `other`. */
  public bucketSlugSql(bucket: BucketDefinition, rank = `g."rank"`): string {
    let start = `${rank}::text`;

    if (bucket.kind === "power-of-ten") {
      start = `case when ${rank} = 0 then '${BELOW_ONE}' else ${rank}::text end`;
    } else if (this.isFractional(bucket)) {
      const tenth = bucket.width < 1 ? ` || '-' || (${rank} % 10)::text` : "";
      start = `${this.dividedSql(rank, "10")}::text${tenth}`;
    }

    return `coalesce(${start}, '${QUERY_SQL_OTHER}')`;
  }

  /** A bucket set: `IS` picks its buckets, and it groups by their ranks. */
  public bucketStorage(bucket: BucketDefinition): QuerySqlStorage {
    return {
      filter: async ({ values }, binder) => {
        const sql = await Promise.resolve(
          this.bucketSql(bucket, values, binder),
        );

        return sql;
      },
      headings: () => this.bucketRankSql(bucket),
      kind: "custom",
      slug: (rank) => this.bucketSlugSql(bucket, rank),
    };
  }

  /**
   * The tags to read for numbers under `slug`: a branch no number carries holds
   * only its children's, and a disabled one no number.
   */
  public carriedTagsOf(slug: string): string[] {
    const children = childrenOf(slug);
    if (children.length === 0 || CARRIED_BRANCHES.includes(slug)) return [slug];

    return this.enabledChildrenOf(slug).flatMap((child) =>
      this.carriedTagsOf(child),
    );
  }

  /** The number column a bucket set reads. */
  public columnOf(bucket: BucketDefinition): string {
    return this.requestsService.fieldOf(bucket.field).column;
  }

  /** A number attribute: compared exactly, and sorted by its column. */
  public fieldStorage(column: string): QuerySqlStorage {
    return {
      filter: async ({ operator, values }, binder) => {
        const sql = await Promise.resolve(
          this.numberSql(column, { operator, values }, binder),
        );

        return sql;
      },
      kind: "custom",
      sortKey: () => `n."${column}"`,
    };
  }

  /** Whether a tag may hold numbers. */
  public isEnabled(slug: string): boolean {
    return !TAGS.some((tag) => tag.slug === slug && tag.isDisabled);
  }

  /** The map over `relation`, aliased `n`, for a query grouping by `level`. */
  public mapOf(relation: NumbersRelation, level?: string): QuerySqlMap {
    return {
      items: { from: `${relation} as n`, id: `n."value"` },
      paging: (request) => this.numbersPagingService.page(request),
      read: (slug) => this.storageOf(slug, level),
      ties: [`n."value"`],
    };
  }

  /** The measures the metrics read over a column, each once; `count` reads none. */
  public measuresReadBy(
    metrics: readonly MetricDefinition[],
  ): MeasureDefinition[] {
    const read = new Set(
      metrics.flatMap(({ expression }) => this.measureSlugsOf(expression)),
    );

    return MEASURES.filter(
      ({ aggregate, slug }) => aggregate !== null && read.has(slug),
    );
  }

  /** A metric as the builder measures it: its measures and its formula. */
  public metricOf(metric: MetricDefinition): QuerySqlMetric {
    return {
      measures: this.measuresReadBy([metric]).flatMap(
        ({ aggregate, expression, slug }) =>
          aggregate === null
            ? []
            : [{ aggregate, name: slug, sql: `n."${String(expression)}"` }],
      ),
      slug: metric.slug,
      sql: this.metricSql(metric.expression),
    };
  }

  /** A metric's formula over the measures, null where a divisor is zero. */
  public metricSql(node: MetricNode): string {
    if (node.kind === "measure") {
      return `"${node.measure}"::double precision`;
    }

    return `(${node.operands
      .map((operand) => this.metricSql(operand))
      .reduce((dividend, divisor) => `${dividend} / nullif(${divisor}, 0)`)})`;
  }

  /** The column of `n` that is true for a tag. */
  public tagColumnOf(slug: string): string {
    return slug.replaceAll("-", "_");
  }

  /**
   * An attribute's values as flags. Grouped by, one no number carries reads its
   * children. Headings and sorting take the values that may hold numbers.
   */
  public valuesStorage(
    slug: string,
    values: readonly string[],
    isGrouped: boolean,
  ): QuerySqlStorage {
    return {
      columnOf: (value) => {
        if (!values.includes(value)) {
          throw new RangeError(`${value} is not a value of ${slug}.`);
        }
        const terms = (isGrouped ? this.carriedTagsOf(value) : [value]).map(
          (tag) => `n."${this.tagColumnOf(tag)}"`,
        );

        return terms.length === 0 ? "false" : `(${terms.join(" or ")})`;
      },
      kind: "flags",
      values: values.filter((value) => this.isEnabled(value)),
    };
  }
}
