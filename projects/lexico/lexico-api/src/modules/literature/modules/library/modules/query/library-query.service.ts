import { Inject, Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

import { LiteratureMappingService } from "../../../mapping/literature-mapping.service";
import {
  LIBRARY_CHILDREN_PAGE_SIZE,
  LIBRARY_DEFAULT_PAGE_SIZE,
  LIBRARY_DEFAULT_SORT,
  LIBRARY_GROUP_SORT_FIELDS,
  libraryArgumentsSchema,
  libraryChildrenArgumentsSchema,
} from "../../library.constants";
import { LibraryAuthorType } from "../cards/library-author.entities";
import { LibraryMatchType } from "../cards/library-match.entities";
import { LibraryPageType } from "../cards/library-page.entities";
import { LibraryTextType } from "../cards/library-text.entities";
import { LibraryTextsPageType } from "../cards/library-texts-page.entities";
import { LibrarySortDirection } from "../sort/library-sort.entities";

import type {
  LibraryAuthorRecord,
  LibraryMatchRange,
  LibraryPageRecord,
  LibrarySort,
  LibrarySortRequest,
  LibraryTextRecord,
  LibraryTextsPageRecord,
  ParsedLibraryArguments,
  ParsedLibraryChildrenArguments,
} from "../../library.types";
import type { LibraryArguments } from "../filtering/library-arguments.entities";
import type { LibraryChildrenArguments } from "../filtering/library-children-arguments.entities";
import type {
  LibraryGroupField,
  LibrarySortField,
} from "../sort/library-sort.entities";
import type { ZodError } from "zod";

/**
 * Parses the library query arguments and maps the records to the pages they answer.
 */
@Injectable()
export class LibraryQueryService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LiteratureMappingService)
    private readonly mappingService: LiteratureMappingService,
  ) {}

  // 🔏 Private Methods

  /** The bad-user-input error that reports every problem in some arguments. */
  private badInput(error: ZodError): GraphQLError {
    return new GraphQLError(
      error.issues.map((issue) => issue.message).join("; "),
      { extensions: { code: "BAD_USER_INPUT" } },
    );
  }

  /** Trims a search, and reads a blank one as no search. */
  private normalizeSearch(search: null | string | undefined): null | string {
    const trimmed = search?.trim() ?? "";
    return trimmed.length === 0 ? null : trimmed;
  }

  /** Maps an author card to its GraphQL type. */
  private toLibraryAuthorType(record: LibraryAuthorRecord): LibraryAuthorType {
    return Object.assign(new LibraryAuthorType(), {
      author: this.mappingService.toAuthorType(record.author),
      matches: record.matches.map((range) => this.toMatchType(range)),
      workCount: record.workCount,
      works: record.works.map((text) => this.toLibraryTextType(text)),
    });
  }

  /** Maps a Text on an author card to its GraphQL type. */
  private toLibraryTextType(record: LibraryTextRecord): LibraryTextType {
    return Object.assign(new LibraryTextType(), {
      childCount: record.childCount,
      matches: record.matches.map((range) => this.toMatchType(range)),
      text: this.mappingService.toTextType(record.text),
    });
  }

  /** Maps a match range to its GraphQL type. */
  private toMatchType(range: LibraryMatchRange): LibraryMatchType {
    return Object.assign(new LibraryMatchType(), {
      end: range.end,
      field: range.field,
      start: range.start,
    });
  }

  // 🌎 Public Methods

  /**
   * Escapes a search term for a LIKE pattern, so that `%` and `_` match
   * themselves and only the wildcards the query adds match anything.
   */
  public escapeLikePattern(term: string): string {
    return term.replaceAll(/[\\%_]/g, (character) => `\\${character}`);
  }

  /** Finds every non-overlapping, case-insensitive occurrence of a term in a field's value, as offsets into the original value. */
  public findMatchRanges(
    field: string,
    value: null | string | undefined,
    term: null | string,
  ): LibraryMatchRange[] {
    if (term === null || term.length === 0 || !value) {
      return [];
    }
    const pattern = new RegExp(
      term.replaceAll(/[$()*+.?[\\\]^{|}]/g, String.raw`\$&`),
      "giu",
    );
    return [...value.matchAll(pattern)].map((match) => ({
      end: match.index + match[0].length,
      field,
      start: match.index,
    }));
  }

  /** Computes the match ranges of every named field against a lowercased term. */
  public matchRangesOf(
    fields: Record<string, null | string | undefined>,
    term: null | string,
  ): LibraryMatchRange[] {
    return Object.entries(fields).flatMap(([field, value]) =>
      this.findMatchRanges(field, value, term),
    );
  }

  /** The sorts in order, keeping the first of a repeated attribute; each group leads. No sorts means the default. */
  public normalizeSorts(
    sorts: null | readonly LibrarySortRequest[] | undefined,
    groups: null | readonly LibraryGroupField[] | undefined = [],
  ): LibrarySort[] {
    const seen = new Set<LibrarySortField>();
    const kept: LibrarySort[] = [];
    const named = sorts ?? [];
    const leading = (groups ?? []).map((group) => {
      const field = LIBRARY_GROUP_SORT_FIELDS[group];
      return {
        direction:
          named.find((sort) => sort.field === field)?.direction ??
          LibrarySortDirection.ASC,
        field,
      };
    });
    for (const sort of [...leading, ...named]) {
      if (!seen.has(sort.field)) {
        seen.add(sort.field);
        kept.push({
          direction: sort.direction ?? LibrarySortDirection.ASC,
          field: sort.field,
        });
      }
    }
    return kept.length === 0 ? [{ ...LIBRARY_DEFAULT_SORT }] : kept;
  }

  /**
   * Validates library arguments at the resolver boundary. Invalid input is
   * reported to the client as a bad user input error.
   */
  public parseLibraryArguments(
    arguments_: LibraryArguments,
  ): ParsedLibraryArguments {
    const result = libraryArgumentsSchema.safeParse(arguments_);
    if (!result.success) {
      throw this.badInput(result.error);
    }
    return {
      filters: result.data.filters ?? {},
      page: result.data.page ?? 1,
      pageSize: result.data.pageSize ?? LIBRARY_DEFAULT_PAGE_SIZE,
      search: this.normalizeSearch(result.data.search),
      sort: this.normalizeSorts(result.data.sort, result.data.group),
    };
  }

  /**
   * Validates children arguments at the resolver boundary, like
   * {@link parseLibraryArguments}.
   */
  public parseLibraryChildrenArguments(
    arguments_: LibraryChildrenArguments,
  ): ParsedLibraryChildrenArguments {
    const result = libraryChildrenArgumentsSchema.safeParse(arguments_);
    if (!result.success) {
      throw this.badInput(result.error);
    }
    return {
      page: result.data.page ?? 1,
      pageSize: result.data.pageSize ?? LIBRARY_CHILDREN_PAGE_SIZE,
      parentTextId: result.data.parentTextId,
      search: this.normalizeSearch(result.data.search),
    };
  }

  /**
   * The lowercased term a search matches, and the LIKE pattern that matches it.
   * Both are null when there is no search.
   */
  public searchPatternsOf(search: null | string): {
    readonly pattern: null | string;
    readonly term: null | string;
  } {
    const term = search?.toLowerCase() ?? null;
    return {
      pattern: term === null ? null : `%${this.escapeLikePattern(term)}%`,
      term,
    };
  }

  /** Maps a library page to its GraphQL type. */
  public toLibraryPageType(page: LibraryPageRecord): LibraryPageType {
    return Object.assign(new LibraryPageType(), {
      authors: page.authors.map((author) => this.toLibraryAuthorType(author)),
      pageCount: page.pageCount,
      totalCount: page.totalCount,
    });
  }

  /** Maps a page of Texts to its GraphQL type. */
  public toLibraryTextsPageType(
    page: LibraryTextsPageRecord,
  ): LibraryTextsPageType {
    return Object.assign(new LibraryTextsPageType(), {
      pageCount: page.pageCount,
      texts: page.texts.map((text) => this.toLibraryTextType(text)),
      totalCount: page.totalCount,
    });
  }
}
