import { GraphQLError } from "graphql";
import { ZodError } from "zod";

import {
  ATTRIBUTES,
  BUCKETS,
  FIELDS,
  METRICS,
  ROOTS,
  TAGS,
} from "@codebase/enumerrans-core";
import { expandRootFilters, expandRoots } from "@codebase/interface";

import { FILTER_ROWS, QUERY_SCHEMA, ROOT_ROWS } from "./requests.constants";

import type {
  FieldDefinition,
  MetricDefinition,
  NumbersQueryRequest,
  QueryRequest,
} from "./requests.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";

// 🌎 Public Functions

/** The field whose slug is `slug`. @throws a NOT_FOUND error naming it. */
export function fieldOf(slug: string): FieldDefinition {
  const field = FIELDS.find((candidate) => candidate.slug === slug);

  if (field === undefined) {
    throw notFound(slug, "field");
  }

  return field;
}

/** Runs `work`, turning the errors a bad query causes into GraphQL errors with a code. */
export async function guarded<Result>(
  work: () => Promise<Result>,
): Promise<Result> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof RangeError || error instanceof ZodError) {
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

/** Whether the catalog names a slug at all. */
export function isKnown(slug: string): boolean {
  return [ATTRIBUTES, BUCKETS, ROOTS, TAGS].some((catalog) =>
    catalog.some((entry) => entry.slug === slug),
  );
}

/** Whether an attribute's values form a scale, so records sort by them. */
export function isScale(slug: string): boolean {
  return TAGS.some((tag) => tag.slug === slug && tag.isSortable);
}

/** The metrics named, in order. @throws a NOT_FOUND error for an unknown slug. */
export function metricsOf(slugs: readonly string[]): MetricDefinition[] {
  return slugs.map((slug) => {
    const metric = METRICS.find((candidate) => candidate.slug === slug);

    if (metric === undefined) {
      throw isKnown(slug)
        ? new RangeError(`${slug} is not a metric.`)
        : notFound(slug, "metric");
    }

    return metric;
  });
}

/** A NOT_FOUND error that names the slug. */
export function notFound(slug: string, kind = "slug"): GraphQLError {
  return new GraphQLError(`No ${kind} is named ${slug}.`, {
    extensions: { code: "NOT_FOUND" },
  });
}

/**
 * Validates a query and maps it to the statements' request.
 * @throws ZodError, or RangeError for a view.
 */
export function toQueryRequest(
  input: GraphQLData<QueryInput>,
  metrics: readonly string[] = [],
): QueryRequest {
  if (input.viewing) {
    throw new RangeError(
      "Enumerrans keeps no views: send the filtering, grouping, selecting and sorting of the query itself.",
    );
  }

  const query = QUERY_SCHEMA.parse(asLevels(input));

  return {
    pagination: query.pagination,
    request: statementRequestOf(query, metrics),
    ...(present(query.selecting) ? { selecting: query.selecting } : {}),
  };
}

// 🔏 Private Functions

/**
 * The query with each root as its groupable attributes, and each number
 * attribute it groups or opens by as its first step.
 */
function asLevels(input: GraphQLData<QueryInput>): GraphQLData<QueryInput> {
  const { grouping, path } = input;

  return {
    ...input,
    ...(present(grouping)
      ? {
          grouping: {
            ...grouping,
            ...(present(grouping.filters)
              ? {
                  filters: grouping.filters.map((heading) =>
                    headingAt(heading),
                  ),
                }
              : {}),
            levels: expandRoots(grouping.levels, ROOT_ROWS).map((level) =>
              levelOf(level),
            ),
          },
        }
      : {}),
    ...(present(path)
      ? { path: path.map((heading) => headingAt(heading)) }
      : {}),
  };
}

/** A `group/filter` heading under the level its group stands for. */
function headingAt(heading: string): string {
  const [group = "", ...rest] = heading.split("/");

  return [levelOf(group), ...rest].join("/");
}

/** The level a slug groups by: a number attribute's first step, else itself. */
function levelOf(slug: string): string {
  const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);

  return attribute !== undefined && "groupingSteps" in attribute
    ? (attribute.groupingSteps[0] ?? slug)
    : slug;
}

/** Whether a validated optional value was given. */
function present<Value>(value: null | undefined | Value): value is Value {
  return value !== null && value !== undefined;
}

/** A validated query's strips as the statements read them. */
function statementRequestOf(
  { filtering, grouping, pagination, path, sorting }: QueryInputValue,
  metrics: readonly string[],
): NumbersQueryRequest {
  const { page, size } = pagination;
  const { filters, levels } = grouping ?? { levels: [] };

  return {
    chosenHeadings: filters ?? [],
    // Expanded once parsed: the limits count the tree as sent.
    ...(present(filtering)
      ? { filter: expandRootFilters(filtering.root, FILTER_ROWS) }
      : {}),
    levels,
    metrics,
    page: { limit: size, offset: (page - 1) * size },
    path: path ?? [],
    sorting: sorting?.levels ?? [],
  };
}
