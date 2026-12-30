import { Injectable } from "@nestjs/common";

import { QUERY_SQL_OTHER } from "../../query-sql.constants";
import { QuerySqlEntityService } from "../query-sql-entity/query-sql-entity.service";

import {
  QUERY_SQL_COMPARISONS,
  QUERY_SQL_NUMBER_TESTS,
  QUERY_SQL_ORDERED_TYPES,
  QUERY_SQL_TEXT_TERMS,
  QUERY_SQL_VALUE_SCHEMAS,
} from "./query-sql-filtering.constants";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlCondition,
  QuerySqlHeading,
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlPaginationQuery,
  QuerySqlStorage,
  QuerySqlType,
} from "../../query-sql.types";
import type {
  ColumnStorage,
  QuerySqlKept,
  ValuesContext,
  ValuesPart,
} from "./query-sql-filtering.types";

/**
 * Writes a filter tree as one condition that is true or false, never null, over
 * a project's attribute map.
 */
@Injectable()
export class QuerySqlFilteringService {
  // 🏗 Dependency Injection

  constructor(private readonly querySqlEntityService: QuerySqlEntityService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A column matched against values, or undefined for a range. */
  private columnSql(
    { sql, type }: ColumnStorage,
    { operator, values }: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string | undefined {
    const textTerm = QUERY_SQL_TEXT_TERMS[operator];
    const isMatch = ["all-of", "any", "is"].includes(operator);
    if (!isMatch && (textTerm === undefined || type !== "text"))
      return undefined;

    const terms: string[] = [];
    for (const value of values) {
      const bound = binder.bind(value, this.boundTypeOf(value, type));
      terms.push(textTerm ? textTerm(sql, bound) : `${sql} = ${bound}`);
    }
    if (operator !== "any") {
      return this.joined(terms, operator === "all-of" ? "and" : "or");
    }

    return terms.length === 0
      ? `${sql} is not null`
      : `${sql} is not null and not ${this.joined(terms, "or")}`;
  }

  /** One condition, true or false and never null. */
  private async compileCondition(
    condition: QuerySqlCondition,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<string> {
    const storage = map.read(condition.field);
    if (storage?.kind !== "property") {
      return this.storedCondition(condition, storage, binder);
    }

    const { of } = storage;
    const { entity } = this.querySqlEntityService.entitiesOf(of, map);
    const matches = binder.matchesOf(
      of,
      entity,
      this.querySqlEntityService.compileHeadings(of, { binder, map }),
    );
    const matching = await this.storedCondition(
      condition,
      entity.read(condition.field),
      matches.binder,
    );
    const sql = matches.holds(matching);

    return `coalesce(${sql}, false)`;
  }

  /** The tree's conditions, in the order written. */
  private conditionsOf(node: QuerySqlNode): QuerySqlCondition[] {
    const parts = node.and ?? node.or ?? (node.not ? [node.not] : undefined);
    if (parts) return parts.flatMap((part) => this.conditionsOf(part));

    return node.condition ? [node.condition] : [];
  }

  /** Whether a reader's value is a number. */
  private isNumber(value: string): boolean {
    return QUERY_SQL_VALUE_SCHEMAS["double precision"].safeParse(value).success;
  }

  /** The terms joined, `false` for none. */
  private joined(terms: readonly string[], operator: "and" | "or"): string {
    return terms.length === 0 ? "false" : `(${terms.join(` ${operator} `)})`;
  }

  /**
   * A condition on the numbers a link's values stand for, as `is` the values
   * meeting it; else the condition as it is.
   */
  private namedValues(
    condition: QuerySqlCondition,
    storage: ValuesContext["storage"],
  ): QuerySqlCondition {
    const { field, operator, values } = condition;
    const numbers = storage.kind === "link" ? storage.numbers : undefined;
    const isNamed =
      ["all-of", "any"].includes(operator) ||
      (operator === "is" && !values.every((value) => this.isNumber(value)));
    const isMet = isNamed || !numbers ? undefined : this.numberTest(condition);
    if (!numbers || !isMet) return condition;
    const met = [...numbers].filter(([, number]) => isMet(number));

    return { field, operator: "is", values: met.map(([slug]) => slug) };
  }

  /** A linked number compared, or undefined when it is not compared so. */
  private numberSql(
    { absent, numbers, table }: Extract<QuerySqlStorage, { kind: "number" }>,
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string | undefined {
    const isMet = this.numberTest(condition);
    if (!isMet) return undefined;
    // Where holding none meets it, what fails it is asked.
    const isNegated = isMet(absent);
    const asked = [...numbers].filter(
      ([, number]) => isMet(number) !== isNegated,
    );
    const held = binder.holds(
      table,
      asked.map(([id]) => id),
    );

    return isNegated ? `not coalesce(${held}, false)` : held;
  }

  /** The numbers meeting a condition, or undefined when they are not compared so. */
  private numberTest({
    operator,
    values,
  }: QuerySqlCondition): ((number: number) => boolean) | undefined {
    const test = QUERY_SQL_NUMBER_TESTS[operator];
    if (test === undefined) return undefined;
    const operands = values.map((value) => {
      // Only `between` may leave an end open.
      const isOpen = value === "" && operator === "between";
      if (!isOpen && !this.isNumber(value)) {
        throw new RangeError(`${value} is not a number.`);
      }

      return isOpen ? undefined : Number(value);
    });

    return (number) => test(number, operands);
  }

  /** A column within bounds, or undefined when the operator sets none. */
  private rangeSql(
    { sql, type }: ColumnStorage,
    { operator, values }: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string | undefined {
    if (!QUERY_SQL_ORDERED_TYPES.has(type)) return undefined;

    const comparison = QUERY_SQL_COMPARISONS[operator];
    if (comparison === undefined && operator !== "between") return undefined;
    // Both ends of `between` are included, an empty one an open side.
    const bounds =
      comparison === undefined
        ? [
            [">=", values[0] ?? ""],
            ["<=", values[1] ?? ""],
          ]
        : [[comparison, values[0] ?? ""]];

    const terms: string[] = [];
    for (const [sign = "", value = ""] of bounds) {
      if (value === "" && operator === "between") continue;
      const bound = binder.bind(value, this.boundTypeOf(value, type));
      terms.push(`${sql} ${sign} ${bound}`);
    }

    return terms.length === 0
      ? `${sql} is not null`
      : this.joined(terms, "and");
  }

  /** One condition on what a record stores itself. */
  private async storedCondition(
    condition: QuerySqlCondition,
    storage: QuerySqlStorage | undefined,
    binder: QuerySqlBinder,
  ): Promise<string> {
    let sql: string | undefined;
    switch (storage?.kind) {
      case "column": {
        sql =
          this.columnSql(storage, condition, binder) ??
          this.rangeSql(storage, condition, binder);

        break;
      }
      case "custom": {
        // Destructured: `storage.filter(…)` lints as an array's `filter`.
        const { filter } = storage;
        sql = await filter(condition, binder);

        break;
      }
      case "flags":
      case "link": {
        const parts = this.valuesParts(condition, storage);
        sql =
          parts &&
          this.valuesSql(parts, condition.operator, { binder, storage });

        break;
      }
      case "number": {
        sql = this.numberSql(storage, condition, binder);

        break;
      }
      // An entity's own property is no property of another.
      case "property":
      case undefined: {
        throw new RangeError(`Unknown field ${condition.field}.`);
      }
    }
    if (sql === undefined) {
      throw new RangeError(
        `${condition.operator} does not apply to ${condition.field}.`,
      );
    }

    return `coalesce(${sql}, false)`;
  }

  /** The tree as SQL, over its conditions' compiled SQL. */
  private treeSql(
    node: QuerySqlNode,
    compiled: ReadonlyMap<QuerySqlCondition, string>,
  ): string {
    const all = node.and ?? node.or;
    if (all) {
      const terms = all.map((child) => this.treeSql(child, compiled));

      return this.joined(terms, node.and ? "and" : "or");
    }
    if (node.not) return `not ${this.treeSql(node.not, compiled)}`;
    const sql = node.condition ? compiled.get(node.condition) : undefined;
    if (sql !== undefined) return sql;

    throw new RangeError(
      "A filter node sets none of and, or, not or condition.",
    );
  }

  /** What flags or links must hold, or undefined when not comparable so. */
  private valuesParts(
    condition: QuerySqlCondition,
    storage: ValuesContext["storage"],
  ): undefined | ValuesPart[] {
    const { field, operator, values } = this.namedValues(condition, storage);
    if (operator === "all-of") {
      return values.map((value) => ({ isNegated: false, slugs: [value] }));
    }
    if (operator === "any") {
      // Dropped unsaid, a foreign exception would hide less than asked.
      const foreign = values.find((value) => !storage.values.includes(value));
      if (foreign !== undefined) {
        throw new RangeError(`${foreign} is not a value of ${field}.`);
      }
      const excepted = { isNegated: true, slugs: values };

      return [
        { isNegated: false, slugs: storage.values },
        ...(values.length === 0 ? [] : [excepted]),
      ];
    }
    if (operator !== "is") return undefined;

    const picked = values.filter((value) => value !== QUERY_SQL_OTHER);
    const parts: ValuesPart[] =
      picked.length === 0 ? [] : [{ isNegated: false, slugs: picked }];
    if (values.includes(QUERY_SQL_OTHER)) {
      // Holding none of the values.
      parts.push({ isNegated: true, slugs: storage.values });
    }

    return parts;
  }

  /** Flags or links compared, one function deep to spare the call stack. */
  private valuesSql(
    parts: readonly ValuesPart[],
    operator: QuerySqlCondition["operator"],
    { binder, storage }: ValuesContext,
  ): string {
    const terms = parts.map(({ isNegated, slugs }) => {
      const held =
        storage.kind === "link"
          ? binder.holds(
              storage.table,
              slugs.flatMap((slug) => storage.idsOf(slug)),
            )
          : this.joined(
              [...new Set(slugs.map((slug) => storage.columnOf(slug)))],
              "or",
            );

      return isNegated ? `not coalesce(${held}, false)` : held;
    });

    // Any other operator is a number's, met by one of the values.
    const isEvery = operator === "all-of" || operator === "any";

    return this.joined(terms, isEvery ? "and" : "or");
  }

  // 🌎 Public Methods

  /** The type a reader's value is bound as, once known to be one. */
  public boundTypeOf(value: string, type: QuerySqlType): QuerySqlType {
    // A whole number is compared with a fraction, or one too large, as a double.
    const boundType =
      type === "bigint" &&
      !QUERY_SQL_VALUE_SCHEMAS.bigint.safeParse(value).success
        ? "double precision"
        : type;
    if (!QUERY_SQL_VALUE_SCHEMAS[boundType].safeParse(value).success) {
      const isNumeric = type === "bigint" || type === "double precision";

      throw new RangeError(
        `${value} is not a ${isNumeric ? "number" : `${type} value`}.`,
      );
    }

    return boundType;
  }

  /**
   * A filter tree's condition, never null. The binder's `joins` answers its links.
   * @throws RangeError for an unknown field or operator.
   */
  public async compileFilter(
    root: null | QuerySqlNode | undefined,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<string> {
    if (!root) return "true";

    // Conditions first and the tree after, which keeps the call stacks shallow.
    const compiled = new Map(
      await Promise.all(
        this.conditionsOf(root).map(
          async (condition) =>
            [
              condition,
              await this.compileCondition(condition, map, binder),
            ] as const,
        ),
      ),
    );

    return this.treeSql(root, compiled);
  }

  /**
   * The condition of an opened heading: `IS` its value, but that a column's
   * `other` is having no value.
   * @throws RangeError as `compileFilter` does.
   */
  public async compileHeading(
    { field, value }: QuerySqlHeading,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<string> {
    const storage = map.read(field);
    if (storage?.kind === "column" && value === QUERY_SQL_OTHER) {
      return `${storage.sql} is null`;
    }

    return this.compileCondition(
      { field, operator: "is", values: [value] },
      map,
      binder,
    );
  }

  /**
   * The records a filter keeps, once for each opened path they are under.
   * @throws RangeError as `compileFilter` does.
   */
  public async compileKept(
    { filter, paths = [[]] }: Pick<QuerySqlPaginationQuery, "filter" | "paths">,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<QuerySqlKept> {
    const kept = await this.compileFilter(filter, map, binder);
    // Every path's headings at once, which keeps the call stacks shallow.
    const headings = new Map(
      await Promise.all(
        paths
          .flat()
          .map(
            async (heading) =>
              [
                heading,
                await this.compileHeading(heading, map, binder),
              ] as const,
          ),
      ),
    );
    const opened = paths.map((path) =>
      path.length === 0
        ? "true"
        : path.map((heading) => headings.get(heading)).join(" and "),
    );
    const [only = "true"] = opened;

    if (opened.length < 2) {
      return { condition: `${kept} and ${only}`, join: "", path: "0" };
    }

    const places = opened.map((_condition, at) => `(${String(at)})`);
    const cases = opened.map(
      (condition, at) => `when ${String(at)} then ${condition}`,
    );

    return {
      condition: `${kept} and case "opened"."path" ${cases.join(" ")} end`,
      join: ` cross join (values ${places.join(", ")}) as "opened"("path")`,
      path: `"opened"."path"`,
    };
  }

  /**
   * The condition `IS slug` puts on flags or links, built in place for a facet.
   * @throws whatever the storage does for an unknown slug.
   */
  public compileValueHeading(slug: string, context: ValuesContext): string {
    const condition = { field: "", operator: "is", values: [slug] } as const;
    const parts = this.valuesParts(condition, context.storage) ?? [];

    return `coalesce(${this.valuesSql(parts, "is", context)}, false)`;
  }
}
