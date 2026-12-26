import { GraphQLError } from "graphql";

import { expandRootFilters, expandRoots } from "@codebase/interface";

import type { AttributeCatalog, NamedAttribute } from "./query-lookup.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";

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
 * The query with each root's `ANY` written as its attributes. Numbers list no
 * values here, so only categories are.
 */
export function expandedFilter<
  Query extends Pick<QueryInputValue, "filtering">,
>(query: Query, { bySlug }: AttributeCatalog): Query {
  const { filtering } = query;

  if (!filtering) return query;

  const rows = [...bySlug.values()];
  const slugOf = new Map(rows.map(({ id, slug }) => [id, slug]));
  // Rows are in menu order, so a place among them is an order. A row whose
  // parent was not read keeps its id, so it is never taken for a root.
  const offered = rows.map(
    ({ isFilterable, level, parentId, slug }, order) => ({
      isFilterable,
      parents:
        level === "root"
          ? []
          : [{ order, slug: slugOf.get(parentId ?? "") ?? parentId ?? "" }],
      slug,
    }),
  );

  return {
    ...query,
    filtering: { root: expandRootFilters(filtering.root, offered) },
  };
}

/**
 * The query with each root it groups or sorts by written as its fields that can
 * be, in their order.
 */
export function expandedQuery<
  Query extends Pick<GraphQLData<QueryInput>, "grouping" | "sorting">,
>(query: Query, catalog: AttributeCatalog): Query {
  const { grouping, sorting } = query;

  return {
    ...query,
    ...(grouping && {
      grouping: {
        ...grouping,
        levels: expandedLevels(grouping.levels, catalog, "isGroupable"),
      },
    }),
    ...(sorting && {
      sorting: {
        // A field sorted by again orders nothing its first place left.
        levels: sorting.levels
          .flatMap(({ field, order }) =>
            expandedLevels([field], catalog, "isSortable").map((each) => ({
              field: each,
              order,
            })),
          )
          .filter(
            ({ field }, index, all) =>
              all.findIndex((level) => level.field === field) === index,
          ),
      },
    }),
  };
}

/** A number heading's number, `0-125` being 0.125, else undefined. */
export function headingNumber(slug: string): number | undefined {
  const number = /^\d+(?:-\d+)?$/u.test(slug)
    ? Number(slug.replace("-", "."))
    : Number.NaN;

  return Number.isFinite(number) ? number : undefined;
}

/** A number's heading, whose slug may hold no dot. */
export function headingSlug(number: number): string {
  return String(number).replace(".", "-");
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

/** A `NOT_FOUND` error that names the slug. */
export function notFound(slug: string, kind: string): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${slug}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

// 🔏 Private Functions

/**
 * Each root's fields that can be grouped or sorted, in its place; levels naming
 * no root are kept, repeats and all.
 */
function expandedLevels(
  levels: readonly string[],
  { bySlug }: AttributeCatalog,
  can: "isGroupable" | "isSortable",
): string[] {
  if (levels.every((slug) => bySlug.get(slug)?.level !== "root")) {
    return [...levels];
  }
  const rows = [...bySlug.values()];
  const slugOf = new Map(rows.map(({ id, slug }) => [id, slug]));
  // Rows are in menu order, so a place among them is an order.
  const offered = rows.flatMap((row, order) => {
    if (row.level === "root") return [{ parents: [], slug: row.slug }];
    if (!row[can]) return [];
    const parent = slugOf.get(row.parentId ?? "") ?? "";

    return [{ parents: [{ order, slug: parent }], slug: row.slug }];
  });

  return expandRoots(levels, offered);
}
