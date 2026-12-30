import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { queryInputSchema, QueryRootsService } from "@codebase/interface";
import { QUERY_SQL_OTHER } from "@codebase/persistence";

import { QueryErrorsService } from "./modules/query-errors/query-errors.service";

import type { QueryAttribute, QueryRequest, QuerySort } from "./queries.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlHeading } from "@codebase/persistence";

/**
 * Checks a query against the attributes it may name.
 */
@Injectable()
export class QueriesService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(QueryErrorsService)
    private readonly queryErrorsService: QueryErrorsService,
    private readonly queryRootsService: QueryRootsService,
  ) {}

  // 🔐 Private Fields

  private readonly querySchema = queryInputSchema();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The query with each root as the attributes it groups by. */
  private asFacets(
    input: GraphQLData<QueryInput>,
    attributes: readonly QueryAttribute[],
  ): GraphQLData<QueryInput> {
    const { grouping } = input;

    return grouping
      ? {
          ...input,
          grouping: {
            ...grouping,
            facets: this.queryRootsService.expandRoots(
              grouping.facets,
              attributes.filter(
                ({ isGroupable, parents }) =>
                  isGroupable || parents.length === 0,
              ),
            ),
          },
        }
      : input;
  }

  /** The facets grouped by, each a groupable attribute. */
  private facetsOf(
    query: QueryInputValue,
    attributes: readonly QueryAttribute[],
  ): string[] {
    const facets = query.grouping?.facets ?? [];

    for (const facet of facets) {
      if (!this.isGroupable(facet, attributes)) {
        throw this.queryErrorsService.refusalOf(
          facet,
          `${facet} cannot be grouped by.`,
          {
            attributes,
            missing: this.queryErrorsService.notFound("group or filter", facet),
          },
        );
      }
    }

    return facets;
  }

  /** The heading an `attribute/option` or `attribute/other` slug names. */
  private headingOf(
    reference: string,
    attributes: readonly QueryAttribute[],
  ): QuerySqlHeading {
    const [attribute = "", slug = ""] = reference.split("/");
    const missing = this.queryErrorsService.notFound(
      "group or filter",
      reference,
    );

    // Only an attribute that groups has headings.
    if (!this.isGroupable(attribute, attributes)) {
      throw this.queryErrorsService.refusalOf(
        attribute,
        `${attribute} cannot be grouped by.`,
        {
          attributes,
          missing,
        },
      );
    }

    const isValue =
      slug === QUERY_SQL_OTHER ||
      attributes.some(
        (row) =>
          row.slug === slug &&
          row.parents.some((parent) => parent.slug === attribute),
      );

    if (!isValue) {
      throw this.queryErrorsService.refusalOf(
        slug,
        `${slug} is not a value of ${attribute}.`,
        {
          attributes,
          missing,
        },
      );
    }

    return { field: attribute, value: slug };
  }

  /** Whether a slug names an attribute that groups. */
  private isGroupable(
    slug: string,
    attributes: readonly QueryAttribute[],
  ): boolean {
    return attributes.some((row) => row.slug === slug && row.isGroupable);
  }

  /** The query as its schema reads it. */
  private parse(input: GraphQLData<QueryInput>): QueryInputValue {
    try {
      return this.querySchema.parse(input);
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;

      // A ZodError's own message is its issues as JSON.
      throw this.queryErrorsService.badInput(
        error.issues.map((issue) => issue.message).join(" "),
      );
    }
  }

  /** A path's headings, each of the facet at its depth. */
  private pathOf(
    references: readonly string[],
    facets: readonly string[],
    attributes: readonly QueryAttribute[],
  ): QuerySqlHeading[] {
    const path = references.map((reference) =>
      this.headingOf(reference, attributes),
    );

    if (path.some(({ field }, depth) => field !== facets[depth])) {
      throw this.queryErrorsService.badInput(
        "A path's headings must belong to the grouping facets, in order.",
      );
    }

    return path;
  }

  /** The sort facets, a root as its attributes: sortable or added, one count. */
  private sortsOf(
    query: QueryInputValue,
    attributes: readonly QueryAttribute[],
    addedSorts: readonly string[],
  ): QuerySort[] {
    const rows = attributes.filter(
      ({ isSortable, parents }) => isSortable || parents.length === 0,
    );
    // Expanded once parsed: the limits count the facets as sent.
    const sorts = (query.sorting?.facets ?? []).flatMap(({ field, order }) =>
      this.queryRootsService.expandRoots([field], rows).map((member) => ({
        field: member,
        order,
      })),
    );

    for (const { field } of sorts) {
      const isSortable = attributes.some(
        (row) => row.slug === field && row.isSortable,
      );

      if (!isSortable && field !== "count" && !addedSorts.includes(field)) {
        throw this.queryErrorsService.refusalOf(
          field,
          `${field} cannot be sorted by.`,
          {
            attributes,
            missing: this.queryErrorsService.notFound("sort", field),
          },
        );
      }
    }
    if (sorts.filter(({ field }) => field === "count").length > 1) {
      throw this.queryErrorsService.badInput(
        "A sorting takes at most one count facet.",
      );
    }

    return sorts;
  }

  // 🌎 Public Methods

  /**
   * The query checked, sorting also by the count and `addedSorts`.
   * @throws NOT_FOUND for an unknown slug, or BAD_USER_INPUT.
   */
  public read(
    input: GraphQLData<QueryInput>,
    attributes: readonly QueryAttribute[],
    addedSorts: readonly string[] = [],
  ): QueryRequest {
    // Roots expand first, so headings are checked against what they stand for.
    const query = this.parse(this.asFacets(input, attributes));

    if (query.viewing)
      throw this.queryErrorsService.notFound("view", query.viewing.view);

    const facets = this.facetsOf(query, attributes);
    const path = this.pathOf(query.path ?? [], facets, attributes);
    const sorts = this.sortsOf(query, attributes, addedSorts);

    const { filtering, pagination } = query;

    return {
      facets,
      // Expanded once parsed: the limits count the tree as sent.
      filtering: filtering
        ? {
            root: this.queryRootsService.expandRootFilters(
              filtering.root,
              attributes,
            ),
          }
        : undefined,
      pagination,
      path,
      sorts,
    };
  }
}
