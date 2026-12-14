import { GraphQLError } from "graphql";
import { ZodError } from "zod";

import { FIELDS } from "@codebase/enumerunt-core";
import { queryInputSchema } from "@codebase/interface";
import { BitmapIdentifierError, UnknownSlugError } from "@codebase/persistence";

import { VIEWS } from "../views/views.constants";

import { COUNT_SORT } from "./levels.constants";

import type {
  BitmapRequest,
  FieldDefinition,
  FilterTreeNode,
} from "./levels.types";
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
  if (present(node.filter)) {
    return { filter: referenceOf(node.filter) };
  }
  if (present(node.range)) {
    const { end, field, start } = node.range;

    return {
      range: {
        column: fieldOf(field).column,
        ...(present(end) ? { end } : {}),
        ...(present(start) ? { start } : {}),
      },
    };
  }

  throw new RangeError(
    "A filter node sets none of and, or, not, filter or range.",
  );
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
      throw new GraphQLError(error.message, {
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
 * Validates a query, applies its view, and maps it to bitmap inputs.
 * @throws ZodError, or NOT_FOUND for an unknown slug.
 */
export function toBitmapRequest(input: GraphQLData<QueryInput>): BitmapRequest {
  const query = viewed(queryInputSchema.parse(input));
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
      levels: query.grouping?.levels ?? [],
      sort: headings,
    },
    ...(present(query.selecting) ? { selecting: query.selecting } : {}),
  };
}

// 🔏 Private Functions

/** Whether a validated optional value was given. */
function present<Value>(value: null | undefined | Value): value is Value {
  return value !== null && value !== undefined;
}

/** `group/filter` as a filter reference. */
function referenceOf(text: string): FilterReference {
  const [group = "", slug = ""] = text.split("/");

  return { group, slug };
}

/** The heading sort and the member sort a query's sorting asks for. */
function sortsOf(levels: readonly { direction: string; slug: string }[]): {
  headings: BitmapSort;
  members: BitmapSort;
} {
  const count = levels.find(({ slug }) => slug === COUNT_SORT);
  const field = levels.find(({ slug }) => slug !== COUNT_SORT);

  return {
    headings:
      count === undefined
        ? {}
        : { descending: count.direction === "descending" },
    members:
      field === undefined
        ? {}
        : {
            column: fieldOf(field.slug).column,
            descending: field.direction === "descending",
          },
  };
}

/** The query with the view's strips beneath the ones it names itself. */
function viewed(query: QueryInputValue): QueryInputValue {
  if (!present(query.viewing)) {
    return query;
  }

  const { view: slug } = query.viewing;
  const view = VIEWS.find((candidate) => candidate.slug === slug);

  if (view === undefined) {
    throw notFound(slug, "view");
  }

  return {
    ...query,
    filtering: query.filtering ?? view.query.filtering,
    grouping: query.grouping ?? view.query.grouping,
    selecting: query.selecting ?? view.query.selecting,
    sorting: query.sorting ?? view.query.sorting,
  };
}
