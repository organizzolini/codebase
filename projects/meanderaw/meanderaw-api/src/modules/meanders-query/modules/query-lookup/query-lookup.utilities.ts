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

/**
 * Keeps links to any attribute: a value by id, a field by its values'. Uses
 * `or`, since pg_duckdb loses a parameter's type inside `in`.
 */
export function linksToSql(
  bind: (id: string) => string,
  column: string,
  picks: readonly NamedAttribute[],
): string {
  const terms = picks.map(({ id, parentId }) =>
    parentId === null
      ? `${column} in (select id from attributes where parent_id = ${bind(id)})`
      : `${column} = ${bind(id)}`,
  );

  return `(${terms.join(" or ") || "false"})`;
}

/** A `NOT_FOUND` error that names the slug. */
export function notFound(slug: string, kind: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${slug}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

// 🔏 Private Functions
