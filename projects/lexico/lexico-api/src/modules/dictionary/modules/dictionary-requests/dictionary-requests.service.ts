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

import type { CompiledFilter } from "../dictionary-filter-sql/dictionary-filter-sql.types";
import type {
  DictionaryHeading,
  DictionaryRequest,
  DictionarySelect,
  DictionarySort,
} from "./dictionary-requests.types";
import type {
  FilteringInput,
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";

/**
 * Checks a dictionary query against the catalog, and selects the lemmas at its opened headings.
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

  private readonly querySchema = queryInputSchema();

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
      return this.querySchema.parse(input);
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;

      // A ZodError's own message is its issues as JSON.
      throw new GraphQLError(
        error.issues.map((issue) => issue.message).join(" "),
        {
          extensions: { code: "BAD_USER_INPUT" },
        },
      );
    }
  }

  /** A path's headings, each of the level at its depth. */
  private pathOf(
    references: readonly string[],
    levels: readonly string[],
  ): DictionaryHeading[] {
    const path = references.map((reference) => this.headingOf(reference));

    if (path.some(({ attribute }, depth) => attribute !== levels[depth])) {
      throw new GraphQLError(
        "A path's headings must belong to the grouping levels, in order.",
        {
          extensions: { code: "BAD_USER_INPUT" },
        },
      );
    }

    return path;
  }

  /** The sort levels, each in the catalog, at most one of them by count. */
  private sortsOf(query: QueryInputValue): DictionarySort[] {
    const catalog = this.catalogService.catalog();
    const sorts = query.sorting?.levels ?? [];

    for (const { field } of sorts) {
      if (!catalog.sorts.some(({ slug }) => slug === field)) {
        throw notFound("sort", field);
      }
    }
    if (sorts.filter(({ field }) => field === "count").length > 1) {
      throw new GraphQLError("A sorting takes at most one count level.", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    return sorts;
  }

  // 🌎 Public Methods

  /**
   * The lemmas a query matches under a path, as the CTE `matched` over `lexemes`, for one DuckDB statement.
   */
  public async matched(
    filtering: FilteringInput | undefined,
    path: readonly DictionaryHeading[],
    { columns, joins = [] }: DictionarySelect,
  ): Promise<CompiledFilter> {
    const compiled = await this.filterSqlService.compile(filtering);
    const parameters = [...compiled.parameters];
    const joined = new Set(joins);
    const conditions = path.map(({ attribute, value }) => {
      const expression = this.filterSqlService.expressionOf(attribute);
      for (const join of expression.joins) joined.add(join);

      return `${expression.value} = ${analyticalValue(parameters, value)}`;
    });
    const where = conditions.length > 0 ? conditions.join(" and ") : "true";

    return {
      parameters,
      sql: `with filtered as (${compiled.sql}), matched as (select ${columns} from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id ${[...joined].join(" ")} where ${where})`,
    };
  }

  /**
   * The query's page, grouping, path and sorts.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public read(input: GraphQLData<QueryInput>): DictionaryRequest {
    const query = this.parse(input);
    const catalog = this.catalogService.catalog();

    if (query.viewing) throw notFound("view", query.viewing.view);

    for (const level of query.grouping?.levels ?? []) {
      const attribute = catalog.attributes.find(({ slug }) => slug === level);

      if (!attribute?.strips.includes(QueryStrip.GROUP)) {
        throw notFound("group or filter", level);
      }
    }
    // Chosen headings narrow no lemmas, but must exist.
    const chosen = (query.grouping?.filters ?? []).map((reference) =>
      this.headingOf(reference),
    );
    const levels = query.grouping?.levels ?? [];
    const path = this.pathOf(query.path ?? [], levels);
    const sorts = this.sortsOf(query);

    return { chosen, levels, pagination: query.pagination, path, sorts };
  }
}
