import { Injectable } from "@nestjs/common";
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
import { QueryPathsService, QueryRootsService } from "@codebase/interface";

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

/**
 * Reads a GraphQL query into the request the services answer, and turns what
 * goes wrong into the errors a caller sees.
 */
@Injectable()
export class RequestsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly queryPathsService: QueryPathsService,
    private readonly queryRootsService: QueryRootsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The query with each root as its groupable attributes, and each number
   * attribute it groups or opens by as its first step.
   */
  private asFacets(input: GraphQLData<QueryInput>): GraphQLData<QueryInput> {
    const { grouping, path } = input;

    return {
      ...input,
      ...(this.present(grouping)
        ? {
            grouping: {
              ...grouping,
              facets: this.queryRootsService
                .expandRoots(grouping.facets, ROOT_ROWS)
                .map((facet) => this.facetOf(facet)),
            },
          }
        : {}),
      ...(this.present(path)
        ? { path: path.map((heading) => this.headingAt(heading)) }
        : {}),
    };
  }

  /** The facet a slug groups by: a number attribute's first step, else itself. */
  private facetOf(slug: string): string {
    const attribute = ATTRIBUTES.find((candidate) => candidate.slug === slug);

    return attribute !== undefined && "groupingSteps" in attribute
      ? (attribute.groupingSteps[0] ?? slug)
      : slug;
  }

  /** A `group/filter` heading under the facet its group stands for. */
  private headingAt(heading: string): string {
    const [group = "", ...rest] = heading.split("/");

    return [this.facetOf(group), ...rest].join("/");
  }

  /** Whether a validated optional value was given. */
  private present<Value>(value: null | undefined | Value): value is Value {
    return value !== null && value !== undefined;
  }

  /** A validated query's strips as the statements read them. */
  private statementRequestOf(
    { filtering, grouping, pagination, sorting }: QueryInputValue,
    metrics: readonly string[],
    paths: readonly (readonly string[])[],
  ): NumbersQueryRequest {
    const { page, size } = pagination;
    const { facets } = grouping ?? { facets: [] };

    return {
      // Expanded once parsed: the limits count the tree as sent.
      ...(this.present(filtering)
        ? {
            filter: this.queryRootsService.expandRootFilters(
              filtering.root,
              FILTER_ROWS,
            ),
          }
        : {}),
      facets,
      metrics,
      page: { limit: size, offset: (page - 1) * size },
      paths,
      sorting: sorting?.facets ?? [],
    };
  }

  // 🌎 Public Methods

  /** The field whose slug is `slug`. @throws a NOT_FOUND error naming it. */
  public fieldOf(slug: string): FieldDefinition {
    const field = FIELDS.find((candidate) => candidate.slug === slug);

    if (field === undefined) {
      throw this.notFound(slug, "field");
    }

    return field;
  }

  /** Runs `work`, turning the errors a bad query causes into GraphQL errors with a code. */
  public async guarded<Result>(work: () => Promise<Result>): Promise<Result> {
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
  public isKnown(slug: string): boolean {
    return [ATTRIBUTES, BUCKETS, ROOTS, TAGS].some((catalog) =>
      catalog.some((entry) => entry.slug === slug),
    );
  }

  /** The metrics named, in order. @throws a NOT_FOUND error for an unknown slug. */
  public metricsOf(slugs: readonly string[]): MetricDefinition[] {
    return slugs.map((slug) => {
      const metric = METRICS.find((candidate) => candidate.slug === slug);

      if (metric === undefined) {
        throw this.isKnown(slug)
          ? new RangeError(`${slug} is not a metric.`)
          : this.notFound(slug, "metric");
      }

      return metric;
    });
  }

  /** A NOT_FOUND error that names the slug. */
  public notFound(slug: string, kind = "slug"): GraphQLError {
    return new GraphQLError(`No ${kind} is named ${slug}.`, {
      extensions: { code: "NOT_FOUND" },
    });
  }

  /**
   * Validates queries alike but for their paths, as the statements' one request.
   * @throws ZodError, or RangeError for a view.
   */
  public toQueryRequest(
    inputs: readonly GraphQLData<QueryInput>[],
    metrics: readonly string[] = [],
  ): QueryRequest {
    if (inputs.some(({ viewing }) => viewing)) {
      throw new RangeError(
        "Enumerrans keeps no views: send the filtering, grouping, selecting and sorting of the query itself.",
      );
    }

    const queries = inputs.map((input) =>
      QUERY_SCHEMA.parse(this.asFacets(input)),
    );
    const query = this.queryPathsService.firstOf(queries);

    return {
      pagination: query.pagination,
      request: this.statementRequestOf(
        query,
        metrics,
        queries.map(({ path }) => path ?? []),
      ),
      ...(this.present(query.selecting) ? { selecting: query.selecting } : {}),
    };
  }
}
