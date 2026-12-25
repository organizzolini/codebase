import { Injectable } from "@nestjs/common";

import {
  BUCKETS,
  CARRIED_BRANCHES,
  childrenOf,
  FIELDS,
  TAGS,
} from "@codebase/enumerrans-core";
import { ConditionOperator } from "@codebase/interface";

import { OTHER } from "../../../requests/requests.constants";
import { notFound } from "../../../requests/requests.utilities";

import {
  ABUNDANCY_BOUND_LIMIT,
  ABUNDANCY_MAXIMUM_DENOMINATOR,
  FIELD_BOUND_LIMIT,
} from "./filtering-sql.constants";
import {
  boundsAt,
  carriedTagsOf,
  checkBelow,
  checkFilterable,
  columnOf,
  largestFractionAtMost,
  smallestFractionAtLeast,
  tagColumnOf,
} from "./filtering-sql.utilities";

import type { FilterTreeNode } from "../../../requests/requests.types";
import type {
  Bindings,
  FilteringCondition,
  Range,
} from "./filtering-sql.types";
import type { BucketDefinition } from "@codebase/enumerrans-core";

/**
 * Compiles a filter tree and a path into a condition on a number `n`, running on
 * Postgres and on DuckDB. Every condition is true or false, never null, so `not`
 * keeps the numbers without a value.
 */
@Injectable()
export class FilteringSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A placeholder for a value, the same one each time it is bound. */
  private bind(bindings: Bindings, value: number): string {
    const bound = bindings.placeholders.get(value);
    if (bound !== undefined) return bound;

    // pg_duckdb types a parameter in arithmetic only when it is cast from text.
    const placeholder = `$${bindings.parameters.push(value)}::text::bigint`;
    bindings.placeholders.set(value, placeholder);

    return placeholder;
  }

  /** Numbers in any of the tags picked below a branch, or `other`. */
  private branchSql(branch: string, values: readonly string[]): string {
    const picked = values.filter((value) => value !== OTHER);
    const terms = picked.length === 0 ? [] : [this.tagSql(picked)];

    if (values.includes(OTHER)) {
      const fitsNone = `not ${this.tagSql(childrenOf(branch))}`;
      terms.push(
        CARRIED_BRANCHES.includes(branch)
          ? `(${this.tagSql([branch])} and ${fitsNone})`
          : fitsNone,
      );
    }

    return `(${terms.join(" or ")})`;
  }

  /** Numbers in any of a bucket set's picked buckets, `other` being none. */
  private bucketSql(
    bindings: Bindings,
    bucket: BucketDefinition,
    values: readonly string[],
  ): string {
    const { slug } = bucket;
    const column = columnOf(bucket);

    const terms = values.map((value) => {
      // The database takes no null byte, so no bucket starts with one.
      if (value.includes("\0")) throw notFound(`${slug}/${value}`, "filter");
      if (value === OTHER) return `n."${column}" is null`;

      const bounds = boundsAt(bucket, value);

      return this.rangeSql(bindings, column, {
        end: String(bounds.end),
        isEndIncluded: false,
        start: bounds.start === undefined ? "" : String(bounds.start),
      });
    });

    return `(${terms.join(" or ")})`;
  }

  /** Whether a column is at least, or at most, a decimal bound. */
  private compareSql(
    bindings: Bindings,
    column: string,
    { operator, text }: { operator: "<=" | ">="; text: string },
  ): string {
    // Abundancy is compared as its two integers, never as its double.
    const isRatio = column === "abundancy";
    const nearest =
      operator === ">=" ? smallestFractionAtLeast : largestFractionAtMost;
    const { denominator, numerator } = nearest(text, {
      limit: isRatio ? ABUNDANCY_BOUND_LIMIT : FIELD_BOUND_LIMIT,
      maximumDenominator: isRatio ? ABUNDANCY_MAXIMUM_DENOMINATOR : 1,
    });
    const bound = this.bind(bindings, numerator);

    return isRatio
      ? `n."abundancy_numerator" * ${this.bind(bindings, denominator)} ${operator} ${bound} * n."abundancy_denominator"`
      : `n."${column}" ${operator} ${bound}`;
  }

  /** `IS` picks tags below a branch or buckets; `BETWEEN` ranges a field. */
  private conditionSql(
    bindings: Bindings,
    { field, operator, values }: NonNullable<FilterTreeNode["condition"]>,
  ): string {
    const column = FIELDS.find(({ slug }) => slug === field)?.column;

    if (operator === ConditionOperator.IS) {
      return this.oneOfSql(bindings, field, values);
    }
    if (operator === ConditionOperator.BETWEEN && column !== undefined) {
      // Validated as two numbers, an empty one an open side.
      const [start = "", end = ""] = values;

      return this.rangeSql(bindings, column, {
        end,
        isEndIncluded: true,
        start,
      });
    }

    throw this.refusalOf(field, operator);
  }

  /** The condition of an opened heading, `group/filter`. */
  private headingSql(bindings: Bindings, heading: string): string {
    const [group = "", value = ""] = heading.split("/");

    const bucket = BUCKETS.find(({ slug }) => slug === group);
    if (bucket !== undefined) {
      return this.bucketSql(bindings, bucket, [value]);
    }

    const tag = TAGS.find(({ slug }) => slug === group);
    if (tag === undefined) throw notFound(group, "group");
    if (!tag.isGroupable) {
      throw new RangeError(`${group} cannot be grouped by.`);
    }
    checkBelow(group, [value]);

    return this.branchSql(group, [value]);
  }

  /** One node of the tree as a condition on a number `n`. */
  private nodeSql(bindings: Bindings, node: FilterTreeNode): string {
    const all = node.and ?? node.or;

    if (all) {
      const terms = all.map((child) => this.nodeSql(bindings, child));

      return `(${terms.join(node.and ? " and " : " or ")})`;
    }
    if (node.not) return `not ${this.nodeSql(bindings, node.not)}`;
    if (node.condition) return this.conditionSql(bindings, node.condition);

    throw new RangeError(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** Picks among a bucket set's buckets or the tags below a branch. */
  private oneOfSql(
    bindings: Bindings,
    field: string,
    values: readonly string[],
  ): string {
    const bucket = BUCKETS.find(({ slug }) => slug === field);
    if (bucket !== undefined) {
      return this.bucketSql(bindings, bucket, values);
    }
    if (childrenOf(field).length > 0) {
      return this.pickSql(field, values);
    }

    throw this.refusalOf(field, ConditionOperator.IS);
  }

  /** A filter's picks among the tags below a branch, once each is allowed. */
  private pickSql(branch: string, values: readonly string[]): string {
    checkBelow(branch, values);
    checkFilterable(branch, values);

    return this.branchSql(branch, values);
  }

  /** Numbers in a range of a column, never null. */
  private rangeSql(
    bindings: Bindings,
    column: string,
    { end, isEndIncluded, start }: Range,
  ): string {
    const compare = (operator: "<=" | ">=", text: string): string =>
      this.compareSql(bindings, column, { operator, text });
    const bounds = start === "" ? [] : [compare(">=", start)];

    if (end !== "") {
      bounds.push(
        isEndIncluded ? compare("<=", end) : `not (${compare(">=", end)})`,
      );
    }

    return `coalesce(${bounds.join(" and ")}, false)`;
  }

  /** The error for a condition no attribute takes. */
  private refusalOf(field: string, operator: ConditionOperator): Error {
    const isKnown = [BUCKETS, FIELDS, TAGS].some((catalog) =>
      catalog.some(({ slug }) => slug === field),
    );
    if (!isKnown) return notFound(field, "attribute");

    const name = Object.entries(ConditionOperator)
      .filter(([, value]) => value === operator)
      .map(([key]) => key)
      .join("");

    return new RangeError(`${name} does not apply to ${field}.`);
  }

  /** Whether a number carries any of the tags, or one beneath them. */
  private tagSql(slugs: readonly string[]): string {
    const columns = slugs.map((slug) => `n."${tagColumnOf(slug)}"`);

    return `(${columns.join(" or ")})`;
  }

  // 🌎 Public Methods

  /** Refuses a heading a path could not open. @throws as `compile` does. */
  public checkHeadings(headings: readonly string[]): void {
    const bindings: Bindings = { parameters: [], placeholders: new Map() };
    for (const heading of headings) this.headingSql(bindings, heading);
  }

  /**
   * What the filter and the path's headings all keep, `true` for everything.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad condition.
   */
  public compile(
    root: FilterTreeNode | undefined,
    path: readonly string[],
  ): FilteringCondition {
    const bindings: Bindings = { parameters: [], placeholders: new Map() };
    const conditions = [
      ...(root === undefined ? [] : [this.nodeSql(bindings, root)]),
      ...path.map((heading) => this.headingSql(bindings, heading)),
    ];

    return {
      condition: conditions.join(" and ") || "true",
      parameters: bindings.parameters,
    };
  }

  /**
   * A heading's condition, a tag below a checked branch or `other`, binding
   * nothing and reading the fewest columns.
   */
  public headingCondition(branch: string, pick: string): string {
    const columns = (tags: readonly string[]): string =>
      this.tagSql([...new Set(tags.flatMap((tag) => carriedTagsOf(tag)))]);
    if (pick !== OTHER) return `(${columns([pick])})`;

    const fitsNone = `not ${columns(childrenOf(branch))}`;

    return CARRIED_BRANCHES.includes(branch)
      ? `((${this.tagSql([branch])} and ${fitsNone}))`
      : `(${fitsNone})`;
  }
}
