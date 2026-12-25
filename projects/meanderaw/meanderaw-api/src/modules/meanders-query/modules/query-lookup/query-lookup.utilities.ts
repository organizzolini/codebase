import { GraphQLError } from "graphql";

import type { AttributeCatalog, NamedAttribute } from "./query-lookup.types";

// 🌎 Public Functions

/**
 * The attribute of a slug.
 * @throws a `NOT_FOUND` error naming it.
 */
export function attributeOf(
  { bySlug }: AttributeCatalog,
  slug: string,
  kind = "attribute",
): NamedAttribute {
  const attribute = bySlug.get(slug);

  if (attribute === undefined) throw notFound(slug, kind);

  return attribute;
}

/** A query that cannot be answered, as `BAD_USER_INPUT`. */
export function badInput(message: string): GraphQLError {
  return new GraphQLError(message, {
    extensions: { code: "BAD_USER_INPUT" },
  });
}

/** A number heading's number, `0-125` being 0.125, else undefined. */
export function headingNumber(slug: string): number | undefined {
  return /^\d+(?:-\d+)?$/u.test(slug)
    ? Number(slug.replace("-", "."))
    : undefined;
}

/** A number's heading, whose slug may hold no dot. */
export function headingSlug(number: number): string {
  return String(number).replace(".", "-");
}

/**
 * Keeps links to any attribute: a value by id, a field by its values'. Uses
 * `or`, since pg_duckdb loses a parameter's type inside `in`.
 */
export function linksToSql(
  bind: (id: string) => string,
  column: string,
  picks: readonly NamedAttribute[],
): string {
  const terms = picks.map(({ id, level }) =>
    level === "attribute"
      ? `${column} in (select id from attributes where parent_id = ${bind(id)})`
      : `${column} = ${bind(id)}`,
  );

  return `(${terms.join(" or ") || "false"})`;
}

/**
 * Matches an attribute row that is a picked value, or a picked field's value.
 */
export function namesSql(
  bind: (id: string) => string,
  picks: readonly NamedAttribute[],
  table = "",
): string {
  const terms = picks.map(
    ({ id, level }) =>
      `${table}${level === "attribute" ? "parent_id" : "id"} = ${bind(id)}`,
  );

  return `(${terms.join(" or ")})`;
}

// 🔏 Private Functions

/** A `NOT_FOUND` error that names the slug. */
export function notFound(slug: string, kind: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${slug}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}
