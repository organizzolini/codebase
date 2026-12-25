import { QUERY_SQL_OTHER } from "../../query-sql.constants";

import {
  QUERY_SQL_COMPARISONS,
  QUERY_SQL_ORDERED_TYPES,
  QUERY_SQL_TEXT_TERMS,
  QUERY_SQL_VALUE_SCHEMAS,
} from "./query-sql-filter.constants";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type {
  QuerySqlCondition,
  QuerySqlHeading,
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlType,
} from "../../query-sql.types";
import type {
  ColumnStorage,
  ValuesContext,
  ValuesPart,
} from "./query-sql-filter.types";

// 🌎 Public Functions

/** The type a reader's value is bound as, once known to be one. */
export function boundTypeOf(value: string, type: QuerySqlType): QuerySqlType {
  // A whole number is compared with a fraction, or one too large, as a double.
  const boundType =
    type === "bigint" &&
    !QUERY_SQL_VALUE_SCHEMAS.bigint.safeParse(value).success
      ? "double precision"
      : type;
  if (!QUERY_SQL_VALUE_SCHEMAS[boundType].safeParse(value).success) {
    throw new RangeError(`${value} is not a ${type} value.`);
  }

  return boundType;
}

/**
 * A filter tree's condition, never null, so `not` keeps records without a value.
 * @throws RangeError for an unknown field or operator.
 */
export async function compileFilter(
  root: null | QuerySqlNode | undefined,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): Promise<string> {
  if (!root) return "true";

  // Conditions first and the tree after, which keeps the call stacks shallow.
  const compiled = new Map(
    await Promise.all(
      conditionsOf(root).map(
        async (condition) =>
          [condition, await compileCondition(condition, map, binder)] as const,
      ),
    ),
  );

  return treeSql(root, compiled);
}

/**
 * The condition of an opened heading: `IS` its value, but that a column's
 * `other` is having no value.
 * @throws RangeError as `compileFilter` does.
 */
export async function compileHeading(
  { field, value }: QuerySqlHeading,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): Promise<string> {
  const storage = map.read(field);
  if (storage?.kind === "column" && value === QUERY_SQL_OTHER) {
    return `${storage.sql} is null`;
  }

  return compileCondition(
    { field, operator: "is", values: [value] },
    map,
    binder,
  );
}

/**
 * The condition `IS slug` puts on flags or links, built in place for a level.
 * @throws whatever the storage does for an unknown slug.
 */
export function compileValueHeading(
  slug: string,
  context: ValuesContext,
): string {
  const condition = { field: "", operator: "is", values: [slug] } as const;
  const parts = valuesParts(condition, context.storage) ?? [];

  return `coalesce(${valuesSql(parts, "is", context)}, false)`;
}

// 🔏 Private Functions

/** A column matched against values, or undefined for a range. */
function columnSql(
  { sql, type }: ColumnStorage,
  { operator, values }: QuerySqlCondition,
  binder: QuerySqlBinder,
): string | undefined {
  const textTerm = QUERY_SQL_TEXT_TERMS[operator];
  const isMatch = ["all-of", "any", "is"].includes(operator);
  if (!isMatch && (textTerm === undefined || type !== "text")) return undefined;

  const terms: string[] = [];
  for (const value of values) {
    const bound = binder.bind(value, boundTypeOf(value, type));
    terms.push(textTerm ? textTerm(sql, bound) : `${sql} = ${bound}`);
  }
  if (operator !== "any") {
    return joined(terms, operator === "all-of" ? "and" : "or");
  }

  return terms.length === 0
    ? `${sql} is not null`
    : `${sql} is not null and not ${joined(terms, "or")}`;
}

/** One condition, true or false and never null. */
async function compileCondition(
  condition: QuerySqlCondition,
  map: QuerySqlMap,
  binder: QuerySqlBinder,
): Promise<string> {
  const { field, operator } = condition;
  const storage = map.read(field);
  if (storage === undefined) throw new RangeError(`Unknown field ${field}.`);

  let sql: string | undefined;
  if (storage.kind === "custom") {
    // Destructured: `storage.filter(…)` lints as an array's `filter`.
    const { filter } = storage;
    sql = await filter(condition, binder);
  } else if (storage.kind === "column") {
    sql =
      columnSql(storage, condition, binder) ??
      rangeSql(storage, condition, binder);
  } else {
    const parts = valuesParts(condition, storage);
    sql = parts && valuesSql(parts, operator, { binder, map, storage });
  }
  if (sql === undefined) {
    throw new RangeError(`${operator} does not apply to ${field}.`);
  }

  return `coalesce(${sql}, false)`;
}

/** The tree's conditions, in the order written. */
function conditionsOf(node: QuerySqlNode): QuerySqlCondition[] {
  const parts = node.and ?? node.or ?? (node.not ? [node.not] : undefined);
  if (parts) return parts.flatMap((part) => conditionsOf(part));

  return node.condition ? [node.condition] : [];
}

/** The terms joined, `false` for none. */
function joined(terms: readonly string[], operator: "and" | "or"): string {
  return terms.length === 0 ? "false" : `(${terms.join(` ${operator} `)})`;
}

/** A column within bounds, or undefined when the operator sets none. */
function rangeSql(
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
    const bound = binder.bind(value, boundTypeOf(value, type));
    terms.push(`${sql} ${sign} ${bound}`);
  }

  return terms.length === 0 ? `${sql} is not null` : joined(terms, "and");
}

/** The tree as SQL, over its conditions' compiled SQL. */
function treeSql(
  node: QuerySqlNode,
  compiled: ReadonlyMap<QuerySqlCondition, string>,
): string {
  const all = node.and ?? node.or;
  if (all) {
    const terms = all.map((child) => treeSql(child, compiled));

    return joined(terms, node.and ? "and" : "or");
  }
  if (node.not) return `not ${treeSql(node.not, compiled)}`;
  const sql = node.condition ? compiled.get(node.condition) : undefined;
  if (sql !== undefined) return sql;

  throw new RangeError("A filter node sets none of and, or, not or condition.");
}

/** What flags or links must hold, or undefined when not comparable so. */
function valuesParts(
  { operator, values }: QuerySqlCondition,
  storage: ValuesContext["storage"],
): undefined | ValuesPart[] {
  if (operator === "all-of") {
    return values.map((value) => ({ isNegated: false, slugs: [value] }));
  }
  if (operator === "any") {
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
    // Holding none of the values, unless the map says otherwise.
    parts.push(
      (storage.kind === "flags" ? storage.other : undefined) ?? {
        isNegated: true,
        slugs: storage.values,
      },
    );
  }

  return parts;
}

/** Flags or links compared, one function deep to spare the call stack. */
function valuesSql(
  parts: readonly ValuesPart[],
  operator: QuerySqlCondition["operator"],
  { binder, map, storage }: ValuesContext,
): string {
  const terms: string[] = [];
  for (const part of parts) {
    if (typeof part === "string") {
      terms.push(part);
      continue;
    }
    const matches = new Set<string>();
    for (const slug of part.slugs) {
      if (storage.kind === "flags") {
        matches.add(storage.columnOf(slug));
      } else {
        for (const id of storage.idsOf(slug)) {
          matches.add(
            `"linked".${storage.value} = ${binder.bind(id, storage.type)}`,
          );
        }
      }
    }
    const any = joined([...matches], "or");
    // `exists`, as `not in` is unsafe with a null.
    const held =
      storage.kind === "link" && matches.size > 0
        ? `exists (select 1 from ${storage.table} as "linked" where "linked".${storage.item} = ${map.items.id} and ${any})`
        : any;
    terms.push(part.isNegated ? `not coalesce(${held}, false)` : held);
  }

  return joined(terms, operator === "is" ? "or" : "and");
}
