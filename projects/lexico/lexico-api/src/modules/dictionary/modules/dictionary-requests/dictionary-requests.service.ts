import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { expandRoots, queryInputSchema } from "@codebase/interface";
import { compileFilter, QuerySqlBinder } from "@codebase/persistence";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import {
  badInput,
  headingOptionsOf,
  notFound,
  refusalOf,
} from "../dictionary-filter-sql/dictionary-filter-sql.utilities";

import { ADDED_SORTS, ROOT_ROWS } from "./dictionary-requests.constants";

import type {
  DictionaryHeading,
  DictionaryMatched,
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
 * Checks a dictionary query against its attributes, and selects the lemmas at its opened headings.
 */
@Injectable()
export class DictionaryRequestsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DictionaryFilterSqlService)
    private readonly filterSqlService: DictionaryFilterSqlService,
  ) {}

  // 🔐 Private Fields

  private readonly querySchema = queryInputSchema();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The query with each root as the attributes it groups by. */
  private asLevels(input: GraphQLData<QueryInput>): GraphQLData<QueryInput> {
    const { grouping } = input;

    return grouping
      ? {
          ...input,
          grouping: {
            ...grouping,
            levels: expandRoots(grouping.levels, ROOT_ROWS),
          },
        }
      : input;
  }

  /** The heading an `attribute/option` or `attribute/other` slug names. */
  private headingOf(reference: string): DictionaryHeading {
    const [attribute = "", slug = ""] = reference.split("/");
    const options = headingOptionsOf(attribute);
    const option = options.find((candidate) => candidate.slug === slug);

    if (!option) {
      const missing = notFound("group or filter", reference);

      // Only an attribute that groups has headings.
      throw options.length > 0
        ? refusalOf(slug, `${slug} is not a value of ${attribute}.`, missing)
        : refusalOf(attribute, `${attribute} cannot be grouped by.`, missing);
    }

    return { attribute, value: option.value };
  }

  /** The levels grouped by, each a groupable attribute. */
  private levelsOf(query: QueryInputValue): string[] {
    const { attributes } = this.attributesService.findAll();
    const levels = query.grouping?.levels ?? [];

    for (const level of levels) {
      if (!attributes.find(({ slug }) => slug === level)?.isGroupable) {
        throw refusalOf(
          level,
          `${level} cannot be grouped by.`,
          notFound("group or filter", level),
        );
      }
    }

    return levels;
  }

  /** The query as its schema reads it. */
  private parse(input: GraphQLData<QueryInput>): QueryInputValue {
    try {
      return this.querySchema.parse(input);
    } catch (error) {
      if (!(error instanceof ZodError)) throw error;

      // A ZodError's own message is its issues as JSON.
      throw badInput(error.issues.map((issue) => issue.message).join(" "));
    }
  }

  /** A path's headings, each of the level at its depth. */
  private pathOf(
    references: readonly string[],
    levels: readonly string[],
  ): DictionaryHeading[] {
    const path = references.map((reference) => this.headingOf(reference));

    if (path.some(({ attribute }, depth) => attribute !== levels[depth])) {
      throw badInput(
        "A path's headings must belong to the grouping levels, in order.",
      );
    }

    return path;
  }

  /** The sort levels, each sortable or added, at most one of them by count. */
  private sortsOf(query: QueryInputValue): DictionarySort[] {
    const { attributes } = this.attributesService.findAll();
    const sorts = query.sorting?.levels ?? [];

    for (const { field } of sorts) {
      const isSortable = attributes.some(
        (row) => row.slug === field && row.isSortable,
      );

      if (!isSortable && !ADDED_SORTS.has(field)) {
        throw refusalOf(
          field,
          `${field} cannot be sorted by.`,
          notFound("sort", field),
        );
      }
    }
    if (sorts.filter(({ field }) => field === "count").length > 1) {
      throw badInput("A sorting takes at most one count level.");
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
  ): Promise<DictionaryMatched> {
    const binder = new QuerySqlBinder();
    const { filter, latinScore, map, score } =
      await this.filterSqlService.prepare(filtering, binder);
    const condition = await compileFilter(filter, map, binder);
    const joined = new Set(joins);
    const conditions = path.map(({ attribute, value }) => {
      const expression = this.filterSqlService.expressionOf(attribute);
      for (const join of expression.joins) joined.add(join);

      return `${expression.value} = ${binder.bind(value, "text")}`;
    });
    const where = conditions.length > 0 ? conditions.join(" and ") : "true";
    const clauses = [
      ...binder.expressions,
      `filtered as (select lexemes.id as lexeme_id, ${score} as score, ${latinScore} as latin_score from ${map.items.from} where ${condition})`,
      `matched as (select ${columns} from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id ${[...joined].join(" ")} where ${where})`,
    ];

    return { binder, sql: `with ${clauses.join(", ")}` };
  }

  /**
   * The query's page, grouping, path and sorts.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public read(input: GraphQLData<QueryInput>): DictionaryRequest {
    // Roots expand first, so headings are checked against what they stand for.
    const query = this.parse(this.asLevels(input));

    if (query.viewing) throw notFound("view", query.viewing.view);

    const levels = this.levelsOf(query);
    // Chosen headings narrow no lemmas, but must exist.
    const chosen = (query.grouping?.filters ?? []).map((reference) =>
      this.headingOf(reference),
    );
    const path = this.pathOf(query.path ?? [], levels);
    const sorts = this.sortsOf(query);

    return { chosen, levels, pagination: query.pagination, path, sorts };
  }
}
