import { Inject, Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";
import { ZodError } from "zod";

import { queryInputSchema, QueryStrip } from "@codebase/interface";

import { DICTIONARY_ATTRIBUTES } from "../catalog/catalog.constants";
import { CatalogService } from "../catalog/catalog.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import {
  analyticalValue,
  notFound,
} from "../dictionary-filter-sql/dictionary-filter-sql.utilities";

import type {
  DictionaryHeading,
  DictionaryNarrowing,
  DictionaryRequest,
} from "./dictionary-requests.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";

/**
 * Checks a dictionary query against the catalog, and narrows SQL to its opened headings.
 */
@Injectable()
export class DictionaryRequestsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(CatalogService) private readonly catalogService: CatalogService,
    @Inject(DictionaryFilterSqlService)
    private readonly filterSqlService: DictionaryFilterSqlService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The heading an `attribute/option` slug names. */
  private headingOf(reference: string): DictionaryHeading {
    const [attribute = "", slug = ""] = reference.split("/");
    const option = DICTIONARY_ATTRIBUTES.find(
      (candidate) => candidate.slug === attribute,
    )?.options?.find((candidate) => candidate.slug === slug);

    if (!option) throw notFound("group or filter", reference);

    return { attribute, value: option.value };
  }

  /** The query as its schema reads it. */
  private parse(input: GraphQLData<QueryInput>): QueryInputValue {
    try {
      return queryInputSchema.parse(input);
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;

      // A ZodError's own message is its issues as JSON.
      throw new GraphQLError(
        error.issues.map((issue) => issue.message).join(" "),
        { extensions: { code: "BAD_USER_INPUT" } },
      );
    }
  }

  // 🌎 Public Methods

  /**
   * A path's DuckDB conditions and joins, each join once, its values added to the parameters already bound.
   */
  public narrow(
    path: readonly DictionaryHeading[],
    parameters: unknown[],
  ): DictionaryNarrowing {
    const joins = new Set<string>();
    const conditions = path.map(({ attribute, value }) => {
      const expression = this.filterSqlService.expressionOf(attribute);
      for (const join of expression.joins) joins.add(join);

      return `${expression.value} = ${analyticalValue(parameters, value)}`;
    });

    return { conditions, joins: [...joins] };
  }

  /**
   * The query's page, path and sorts.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public read(input: GraphQLData<QueryInput>): DictionaryRequest {
    const query = this.parse(input);
    const { attributes, sorts } = this.catalogService.catalog();

    if (query.viewing) throw notFound("view", query.viewing.view);

    for (const level of query.grouping?.levels ?? []) {
      const attribute = attributes.find(({ slug }) => slug === level);

      if (!attribute?.strips.includes(QueryStrip.GROUP)) {
        throw notFound("group or filter", level);
      }
    }
    // Chosen headings narrow no lemmas, but must exist.
    for (const reference of query.grouping?.filters ?? []) {
      this.headingOf(reference);
    }

    const levels = query.sorting?.levels ?? [];

    for (const { field } of levels) {
      if (!sorts.some(({ slug }) => slug === field)) {
        throw notFound("sort", field);
      }
    }

    return {
      pagination: query.pagination,
      path: (query.path ?? []).map((reference) => this.headingOf(reference)),
      sorts: levels,
    };
  }
}
