import { GraphQLError } from "graphql";
import { ZodError } from "zod";

import { FIELDS, METRICS } from "@codebase/enumerrans-core";
import { queryInputSchema } from "@codebase/interface";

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

/** The metrics named, in order. @throws a NOT_FOUND error for an unknown slug. */
export function metricsOf(slugs: readonly string[]): MetricDefinition[] {
  return slugs.map((slug) => {
    const metric = METRICS.find((candidate) => candidate.slug === slug);

    if (metric === undefined) {
      throw notFound(slug, "metric");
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

  const query = queryInputSchema.parse(input);

  return {
    pagination: query.pagination,
    request: statementRequestOf(query, metrics),
    ...(present(query.selecting) ? { selecting: query.selecting } : {}),
  };
}

// 🔏 Private Functions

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
    ...(present(filtering) ? { filter: filtering.root } : {}),
    levels,
    metrics,
    page: { limit: size, offset: (page - 1) * size },
    path: path ?? [],
    sorting: sorting?.levels ?? [],
  };
}
