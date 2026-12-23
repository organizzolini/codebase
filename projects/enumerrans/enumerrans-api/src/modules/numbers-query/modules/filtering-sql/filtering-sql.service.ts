import { Injectable } from "@nestjs/common";

import {
  bucketBoundsOf,
  BUCKETS,
  FIELDS,
  TAGS,
} from "@codebase/enumerrans-core";
import { ConditionOperator } from "@codebase/interface";

import { notFound } from "../../../requests/requests.utilities";

import {
  ABUNDANCY_BOUND_LIMIT,
  ABUNDANCY_MAXIMUM_DENOMINATOR,
  CARRIED_BRANCHES,
  FIELD_BOUND_LIMIT,
  OTHER,
} from "./filtering-sql.constants";
import {
  checkChildren,
  checkFilterable,
  childrenOf,
  smallestFractionAtLeast,
} from "./filtering-sql.utilities";

import type { FilterTreeNode } from "../../../requests/requests.types";
import type {
  FilteringSql,
  NumbersSchema,
  Range,
  Statement,
} from "./filtering-sql.types";

/**
 * Compiles a filter tree and a path into one statement that selects the `value`
 * of each number kept, running on Postgres and on DuckDB. Every condition is
 * true or false, never null, so `not` keeps the numbers without a value.
 */
@Injectable()
export class FilteringSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a column is at least a decimal bound. */
  private atLeastSql(
    statement: Statement,
    column: string,
    text: string,
  ): string {
    // Abundancy is compared as its two integers, never as its double.
    const isRatio = column === "abundancy";
    const { denominator, numerator } = smallestFractionAtLeast(text, {
      limit: isRatio ? ABUNDANCY_BOUND_LIMIT : FIELD_BOUND_LIMIT,
      maximumDenominator: isRatio ? ABUNDANCY_MAXIMUM_DENOMINATOR : 1,
    });
    const bound = this.bind(statement, numerator, "bigint");

    return isRatio
      ? `n."abundancy_numerator" * ${this.bind(statement, denominator, "bigint")} >= ${bound} * n."abundancy_denominator"`
      : `n."${column}" >= ${bound}`;
  }

  /** A placeholder for a value, the same one each time it is bound. */
  private bind(
    statement: Statement,
    value: number | string,
    type: "bigint" | "text",
  ): string {
    const key = `${type} ${value}`;
    const bound = statement.placeholders.get(key);
    if (bound !== undefined) return bound;

    // pg_duckdb types a parameter in arithmetic only when it is cast from text.
    const cast = type === "text" ? "::text" : "::text::bigint";
    const placeholder = `$${statement.parameters.push(value)}${cast}`;
    statement.placeholders.set(key, placeholder);

    return placeholder;
  }

  /** Numbers in any of a branch's picked children, or `other`. */
  private branchSql(
    statement: Statement,
    branch: string,
    values: readonly string[],
  ): string {
    const picked = values.filter((value) => value !== OTHER);
    const terms = picked.length === 0 ? [] : [this.tagSql(statement, picked)];

    if (values.includes(OTHER)) {
      const fitsNone = `not ${this.tagSql(statement, childrenOf(branch))}`;
      terms.push(
        CARRIED_BRANCHES.includes(branch)
          ? `(${this.tagSql(statement, [branch])} and ${fitsNone})`
          : fitsNone,
      );
    }

    return `(${terms.join(" or ")})`;
  }

  /** Numbers in any of a bucket set's picked buckets, `other` being none. */
  private bucketSql(
    statement: Statement,
    slug: string,
    values: readonly string[],
  ): string {
    const bucket = BUCKETS.find((candidate) => candidate.slug === slug);
    const field = FIELDS.find((candidate) => candidate.slug === bucket?.field);

    if (bucket === undefined || field === undefined) {
      throw notFound(slug, "bucket set");
    }

    const terms = values.map((value) => {
      // The database takes no null byte, so no bucket starts with one.
      if (value.includes("\0")) throw notFound(`${slug}/${value}`, "filter");
      if (value === OTHER) return `n."${field.column}" is null`;

      const bounds = bucketBoundsOf(bucket, value);
      if (bounds === undefined) {
        throw new RangeError(`No bucket of ${slug} starts at ${value}.`);
      }

      return this.rangeSql(statement, field.column, {
        end: String(bounds.end),
        start: bounds.start === undefined ? "" : String(bounds.start),
      });
    });

    return `(${terms.join(" or ")})`;
  }

  /** `IS` picks a branch's children or buckets; `BETWEEN` ranges a field. */
  private conditionSql(
    statement: Statement,
    { field, operator, values }: NonNullable<FilterTreeNode["condition"]>,
  ): string {
    const column = FIELDS.find(({ slug }) => slug === field)?.column;

    if (operator === ConditionOperator.IS) {
      return this.isSql(statement, field, values);
    }
    if (operator === ConditionOperator.BETWEEN && column !== undefined) {
      // Validated as two numbers, an empty one an open side.
      const [start = "", end = ""] = values;

      return this.rangeSql(statement, column, { end, start });
    }

    throw this.refusalOf(field, operator);
  }

  /** The condition of an opened heading, `group/filter`. */
  private headingSql(statement: Statement, heading: string): string {
    const [group = "", value = ""] = heading.split("/");

    if (BUCKETS.some(({ slug }) => slug === group)) {
      return this.bucketSql(statement, group, [value]);
    }

    const tag = TAGS.find(({ slug }) => slug === group);
    if (tag === undefined) throw notFound(group, "group");
    if (!tag.isGroupable) {
      throw new RangeError(`${group} cannot be grouped by.`);
    }
    checkChildren(group, [value]);

    return this.branchSql(statement, group, [value]);
  }

  /** Picks among a bucket set's buckets or a branch's children. */
  private isSql(
    statement: Statement,
    field: string,
    values: readonly string[],
  ): string {
    if (BUCKETS.some(({ slug }) => slug === field)) {
      return this.bucketSql(statement, field, values);
    }
    if (childrenOf(field).length > 0) {
      return this.pickSql(statement, field, values);
    }

    throw this.refusalOf(field, ConditionOperator.IS);
  }

  /** One node of the tree as a condition on a number `n`. */
  private nodeSql(statement: Statement, node: FilterTreeNode): string {
    const all = node.and ?? node.or;

    if (all) {
      const terms = all.map((child) => this.nodeSql(statement, child));

      return `(${terms.join(node.and ? " and " : " or ")})`;
    }
    if (node.not) return `not ${this.nodeSql(statement, node.not)}`;
    if (node.condition) return this.conditionSql(statement, node.condition);

    throw new RangeError(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** A filter's picks among a branch's children, once each is allowed. */
  private pickSql(
    statement: Statement,
    branch: string,
    values: readonly string[],
  ): string {
    checkChildren(branch, values);
    checkFilterable(branch, values);

    return this.branchSql(statement, branch, values);
  }

  /** Numbers in a range of a column, never null. */
  private rangeSql(
    statement: Statement,
    column: string,
    { end, start }: Range,
  ): string {
    const bounds = [
      ...(start === "" ? [] : [this.atLeastSql(statement, column, start)]),
      ...(end === ""
        ? []
        : [`not (${this.atLeastSql(statement, column, end)})`]),
    ];

    return `coalesce(${bounds.join(" and ")}, false)`;
  }

  /** The error for a condition no attribute takes. */
  private refusalOf(field: string, operator: ConditionOperator): Error {
    const isKnown = [BUCKETS, FIELDS, TAGS].some((catalog) =>
      catalog.some(({ slug }) => slug === field),
    );
    if (!isKnown) return notFound(field, "attribute");

    const [name] =
      Object.entries(ConditionOperator).find(
        ([, value]) => value === operator,
      ) ?? [];

    return new RangeError(`${String(name)} does not apply to ${field}.`);
  }

  /**
   * One row per number carrying a tag looked for, with a column per condition,
   * so the links are read once however large the tree.
   */
  private tagsJoin(statement: Statement, schema: NumbersSchema): string {
    if (statement.tagColumns.size === 0) return "";

    const matches = (slugs: readonly string[]): string =>
      slugs
        .map((slug) => `a."slug" = ${this.bind(statement, slug, "text")}`)
        .join(" or ");
    const columns = [...statement.tagColumns].map(
      ([key, column]) =>
        `count(*) filter (where ${matches(key.split(" "))}) as "${column}"`,
    );
    const everySlug = new Set(
      [...statement.tagColumns.keys()].flatMap((key) => key.split(" ")),
    );

    return `
left join (
  select l."value", ${columns.join(", ")}
  from ${schema}.number_tags as l
  join ${schema}.tag_trees as r on r."descendant_id" = l."tag_id"
  join ${schema}.tags as a on a."id" = r."ancestor_id"
  where ${matches([...everySlug])}
  group by l."value"
) as c on c."value" = n."value"`;
  }

  /** Whether a number carries any of the tags, or one beneath them. */
  private tagSql(statement: Statement, slugs: readonly string[]): string {
    const key = slugs.toSorted().join(" ");
    const column =
      statement.tagColumns.get(key) ?? `t${statement.tagColumns.size}`;
    statement.tagColumns.set(key, column);

    return `coalesce(c."${column}" > 0, false)`;
  }

  // 🌎 Public Methods

  /**
   * One row per number the filter and the path's headings all keep.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad condition.
   */
  public compile(
    schema: NumbersSchema,
    root: FilterTreeNode | undefined,
    path: readonly string[],
  ): FilteringSql {
    const statement: Statement = {
      parameters: [],
      placeholders: new Map(),
      tagColumns: new Map(),
    };
    const conditions = [
      ...(root === undefined ? [] : [this.nodeSql(statement, root)]),
      ...path.map((heading) => this.headingSql(statement, heading)),
    ];
    const join = this.tagsJoin(statement, schema);
    const where =
      conditions.length === 0 ? "" : `\nwhere ${conditions.join(" and ")}`;

    return {
      parameters: statement.parameters,
      sql: `select n."value"\nfrom ${schema}.numbers as n${join}${where}`,
    };
  }
}
