import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { queryInputSchema, QueryRootsService } from "@codebase/interface";

import { ATTRIBUTE_ROWS } from "../attributes/attributes.constants";
import { AttributesService } from "../attributes/attributes.service";
import { DictionaryErrorsService } from "../dictionary-errors/dictionary-errors.service";

import {
  ADDED_SORTS,
  ROOT_ROWS,
  SORT_ROOT_ROWS,
} from "./dictionary-requests.constants";

import type {
  DictionaryRequest,
  DictionarySort,
} from "./dictionary-requests.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlHeading } from "@codebase/persistence";

/**
 * Checks a dictionary query against its attributes.
 */
@Injectable()
export class DictionaryRequestsService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(AttributesService)
    private readonly attributesService: AttributesService,
    @Inject(DictionaryErrorsService)
    private readonly dictionaryErrorsService: DictionaryErrorsService,
    private readonly queryRootsService: QueryRootsService,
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
            levels: this.queryRootsService.expandRoots(
              grouping.levels,
              ROOT_ROWS,
            ),
          },
        }
      : input;
  }

  /** The heading an `attribute/option` or `attribute/other` slug names. */
  private headingOf(reference: string): QuerySqlHeading {
    const [attribute = "", slug = ""] = reference.split("/");
    const options = this.attributesService.headingOptionsOf(attribute);

    if (!options.some((candidate) => candidate.slug === slug)) {
      const missing = this.dictionaryErrorsService.notFound(
        "group or filter",
        reference,
      );

      // Only an attribute that groups has headings.
      throw options.length > 0
        ? this.attributesService.refusalOf(
            slug,
            `${slug} is not a value of ${attribute}.`,
            missing,
          )
        : this.attributesService.refusalOf(
            attribute,
            `${attribute} cannot be grouped by.`,
            missing,
          );
    }

    return { field: attribute, value: slug };
  }

  /** The levels grouped by, each a groupable attribute. */
  private levelsOf(query: QueryInputValue): string[] {
    const { attributes } = this.attributesService.findAll();
    const levels = query.grouping?.levels ?? [];

    for (const level of levels) {
      if (!attributes.find(({ slug }) => slug === level)?.isGroupable) {
        throw this.attributesService.refusalOf(
          level,
          `${level} cannot be grouped by.`,
          this.dictionaryErrorsService.notFound("group or filter", level),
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
      throw this.dictionaryErrorsService.badInput(
        error.issues.map((issue) => issue.message).join(" "),
      );
    }
  }

  /** A path's headings, each of the level at its depth. */
  private pathOf(
    references: readonly string[],
    levels: readonly string[],
  ): QuerySqlHeading[] {
    const path = references.map((reference) => this.headingOf(reference));

    if (path.some(({ field }, depth) => field !== levels[depth])) {
      throw this.dictionaryErrorsService.badInput(
        "A path's headings must belong to the grouping levels, in order.",
      );
    }

    return path;
  }

  /** The sort levels, a root as its attributes: sortable or added, one count. */
  private sortsOf(query: QueryInputValue): DictionarySort[] {
    const { attributes } = this.attributesService.findAll();
    // Expanded once parsed: the limits count the levels as sent.
    const sorts = (query.sorting?.levels ?? []).flatMap(({ field, order }) =>
      this.queryRootsService
        .expandRoots([field], SORT_ROOT_ROWS)
        .map((member) => ({
          field: member,
          order,
        })),
    );

    for (const { field } of sorts) {
      const isSortable = attributes.some(
        (row) => row.slug === field && row.isSortable,
      );

      if (!isSortable && !ADDED_SORTS.has(field)) {
        throw this.attributesService.refusalOf(
          field,
          `${field} cannot be sorted by.`,
          this.dictionaryErrorsService.notFound("sort", field),
        );
      }
    }
    if (sorts.filter(({ field }) => field === "count").length > 1) {
      throw this.dictionaryErrorsService.badInput(
        "A sorting takes at most one count level.",
      );
    }

    return sorts;
  }

  // 🌎 Public Methods

  /**
   * The query's page, filter, grouping, path and sorts.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public read(input: GraphQLData<QueryInput>): DictionaryRequest {
    // Roots expand first, so headings are checked against what they stand for.
    const query = this.parse(this.asLevels(input));

    if (query.viewing)
      throw this.dictionaryErrorsService.notFound("view", query.viewing.view);

    const levels = this.levelsOf(query);
    // Chosen headings narrow no lemmas, but must exist.
    const chosen = (query.grouping?.filters ?? []).map((reference) =>
      this.headingOf(reference),
    );
    const path = this.pathOf(query.path ?? [], levels);
    const sorts = this.sortsOf(query);

    const { filtering, pagination } = query;

    return {
      chosen,
      // Expanded once parsed: the limits count the tree as sent.
      filtering: filtering
        ? {
            root: this.queryRootsService.expandRootFilters(
              filtering.root,
              ATTRIBUTE_ROWS,
            ),
          }
        : undefined,
      levels,
      pagination,
      path,
      sorts,
    };
  }
}
