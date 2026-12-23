import { GraphQLError } from "graphql";
import { ZodError } from "zod";

import { FIELDS, GROUPS } from "@codebase/enumerrans-core";
import { ConditionOperator, queryInputSchema } from "@codebase/interface";
import { BitmapIdentifierError, UnknownSlugError } from "@codebase/persistence";

import { SERVED_TAGS } from "../catalog/catalog.constants";
import { VIEWS } from "../views/views.constants";

import { COUNT_SORT, HEADING_ORDER, VALUE_SORT } from "./requests.constants";

import type { View } from "../views/views.types";
import type {
  BitmapRequest,
  FieldDefinition,
  FilterTreeNode,
} from "./requests.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";
import type {
  BitmapSort,
  FilterNode,
  FilterReference,
} from "@codebase/persistence";

// 🌎 Public Functions

/** The field whose slug is `slug`. @throws a NOT_FOUND error naming it. */
export function fieldOf(slug: string): FieldDefinition {
  const field = FIELDS.find((candidate) => candidate.slug === slug);

  if (field === undefined) {
    throw notFound(slug, "field");
  }

  return field;
}

/** A filter tree node as a bitmap filter node. @throws a BAD_USER_INPUT error for a node that sets nothing. */
export function filterNodeOf(node: FilterTreeNode): FilterNode {
  if (present(node.and)) {
    return { and: node.and.map((child) => filterNodeOf(child)) };
  }
  if (present(node.or)) {
    return { or: node.or.map((child) => filterNodeOf(child)) };
  }
  if (present(node.not)) {
    return { not: filterNodeOf(node.not) };
  }
  if (present(node.condition)) {
    return conditionNodeOf(node.condition);
  }

  throw new RangeError("A filter node sets none of and, or, not or condition.");
}

/** Runs `work`, turning the errors a bad query causes into GraphQL errors with a code. */
export async function guarded<Result>(
  work: () => Promise<Result>,
): Promise<Result> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof UnknownSlugError) {
      throw notFound(error.slug, "group or filter");
    }
    if (
      error instanceof BitmapIdentifierError ||
      error instanceof RangeError ||
      error instanceof ZodError
    ) {
      // A ZodError's own message is its issues as JSON.
      const message =
        error instanceof ZodError
          ? error.issues.map((issue) => issue.message).join(" ")
          : error.message;

      throw new GraphQLError(message, {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    throw error;
  }
}

/** A NOT_FOUND error that names the slug. */
export function notFound(slug: string, kind = "slug"): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${slug}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

/**
 * Validates a query against its view's grouping, applies the view, and maps it to bitmap inputs.
 * @throws ZodError, or NOT_FOUND for an unknown slug.
 */
export function toBitmapRequest(input: GraphQLData<QueryInput>): BitmapRequest {
  const query = viewed(
    queryInputSchema.parse({
      ...input,
      grouping: input.grouping ?? viewOf(input)?.query.grouping,
    }),
  );
  const { headings, members } = sortsOf(query.sorting?.levels ?? []);

  return {
    pagination: query.pagination,
    position: {
      page: {
        limit: query.pagination.size,
        offset: (query.pagination.page - 1) * query.pagination.size,
      },
      path: (query.path ?? []).map((slug) => referenceOf(slug)),
      sort: members,
    },
    query: {
      ...(present(query.filtering)
        ? { filter: filterNodeOf(query.filtering.root) }
        : {}),
      ...(present(query.grouping?.filters)
        ? {
            chosenHeadings: query.grouping.filters.map((slug) =>
              referenceOf(slug),
            ),
          }
        : {}),
      levels: query.grouping?.levels ?? [],
      order: HEADING_ORDER,
      sort: headings,
    },
    ...(present(query.selecting) ? { selecting: query.selecting } : {}),
  };
}

// 🔏 Private Functions

/** IS on a group ORs its filters; BETWEEN on a field ranges it. @throws RangeError for another operator, or NOT_FOUND. */
function conditionNodeOf({
  field,
  operator,
  values,
}: NonNullable<FilterTreeNode["condition"]>): FilterNode {
  const isGroup = GROUPS.some(({ slug }) => slug === field);
  const isField = FIELDS.some(({ slug }) => slug === field);

  if (operator === ConditionOperator.IS && isGroup) {
    // The database takes no null byte, so no stored option holds one.
    const missing = values.find((value) => value.includes("\0"));

    if (missing !== undefined) {
      throw notFound(`${field}/${missing}`, "group or filter");
    }

    return {
      or: values.map((slug) => ({ filter: { group: field, slug } })),
    };
  }
  if (operator === ConditionOperator.BETWEEN && isField) {
    // Validated as two numbers, an empty one an open side.
    const [start = "", end = ""] = values;

    return {
      range: {
        column: fieldOf(field).column,
        ...(end === "" ? {} : { end: Number(end) }),
        ...(start === "" ? {} : { start: Number(start) }),
      },
    };
  }
  if (isGroup || isField || SERVED_TAGS.some(({ slug }) => slug === field)) {
    const names = new Map<string, string>(
      Object.entries(ConditionOperator).map(([name, value]) => [value, name]),
    );

    throw new RangeError(
      `${String(names.get(operator))} does not apply to ${field}.`,
    );
  }

  throw notFound(field, "attribute");
}

/** The member sort of a level: the number itself for `value`, else a field's column. */
function memberSortOf({
  field,
  order,
}: {
  field: string;
  order: string;
}): BitmapSort {
  const descending = order === "descending";

  return field === VALUE_SORT
    ? { descending }
    : { column: fieldOf(field).column, descending };
}

/** Whether a validated optional value was given. */
function present<Value>(value: null | undefined | Value): value is Value {
  return value !== null && value !== undefined;
}

/** `group/filter` as a filter reference. */
function referenceOf(text: string): FilterReference {
  const [group = "", slug = ""] = text.split("/");

  return { group, slug };
}

/** The heading sort and the member sort a query's sorting asks for. @throws RangeError for more than one count level or field level. */
function sortsOf(levels: readonly { field: string; order: string }[]): {
  headings: BitmapSort;
  members: BitmapSort;
} {
  const counts = levels.filter(({ field }) => field === COUNT_SORT);
  const fields = levels.filter(({ field }) => field !== COUNT_SORT);

  if (counts.length > 1 || fields.length > 1) {
    throw new RangeError(
      "A sorting takes at most one count level and one field level.",
    );
  }

  const [count] = counts;
  const [field] = fields;

  return {
    headings:
      count === undefined ? {} : { descending: count.order === "descending" },
    members: field === undefined ? {} : memberSortOf(field),
  };
}

/** The query with the view's filtering, selecting and sorting beneath its own; the grouping is already merged. */
function viewed(query: QueryInputValue): QueryInputValue {
  const view = viewOf(query);

  return view === undefined
    ? query
    : {
        ...query,
        filtering: query.filtering ?? view.query.filtering,
        selecting: query.selecting ?? view.query.selecting,
        sorting: query.sorting ?? view.query.sorting,
      };
}

/** The view a query names, or `undefined` for none. @throws NOT_FOUND for an unknown view. */
function viewOf(query: {
  viewing?: null | undefined | { view: string };
}): undefined | View {
  if (!present(query.viewing)) {
    return undefined;
  }

  const { view: slug } = query.viewing;
  const view = VIEWS.find((candidate) => candidate.slug === slug);

  if (view === undefined) {
    throw notFound(slug, "view");
  }

  return view;
}
