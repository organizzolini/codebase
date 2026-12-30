import { Injectable } from "@nestjs/common";

import { AttributeValueType } from "@codebase/interface/attributes";

import { LIBRARY_SEARCH_ATTRIBUTE } from "../../../library-attributes/library-attributes.constants";

import { LIBRARY_SEARCHED_ATTRIBUTES } from "./library-matching.constants";

import type { LibraryRequest } from "../../../library-requests/library-requests.types";
import type { LibraryMatchType } from "./library-matching.entities";
import type { GraphQLData, HeadingProperty } from "@codebase/interface";
import type { QuerySqlNode } from "@codebase/persistence";

/**
 * Finds where a search is in the words shown, to set them in bold.
 */
@Injectable()
export class LibraryMatchingService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every non-overlapping place of a term in a field, in any case, as offsets into the original value. */
  private findMatchRanges(
    field: string,
    value: null | string | undefined,
    term: null | string,
  ): GraphQLData<LibraryMatchType>[] {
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

  /** One field's ranges in order, those that overlap as one. */
  private joinRanges(
    ranges: readonly GraphQLData<LibraryMatchType>[],
  ): GraphQLData<LibraryMatchType>[] {
    const joined: GraphQLData<LibraryMatchType>[] = [];
    for (const range of ranges.toSorted(
      (first, second) => first.start - second.start,
    )) {
      const last = joined.at(-1);
      if (last && range.start < last.end) {
        last.end = Math.max(last.end, range.end);
      } else joined.push({ ...range });
    }

    return joined;
  }

  /** The lowercased terms a filter searches for, not those it rules out. */
  private searchesOf(filter: QuerySqlNode | undefined): string[] {
    const { and, condition, or } = filter ?? {};
    const terms =
      condition?.field === LIBRARY_SEARCH_ATTRIBUTE
        ? condition.values.map((value) => value.trim().toLowerCase())
        : (and ?? or ?? []).flatMap((node) => this.searchesOf(node));

    return [...new Set(terms)];
  }

  // 🌎 Public Methods

  /** Where a query's searches are in a text's title and in the words of its properties. */
  public matchesOf(
    {
      properties,
      title,
    }: {
      properties: readonly GraphQLData<HeadingProperty>[];
      title: string;
    },
    { attributes, filter }: Pick<LibraryRequest, "attributes" | "filter">,
  ): GraphQLData<LibraryMatchType>[] {
    const terms = this.searchesOf(filter);
    if (terms.length === 0) return [];

    const rows = new Map(attributes.map((row) => [row.slug, row]));
    const fields: Record<string, string | undefined> = { title };
    for (const { slug, values } of properties) {
      if (!LIBRARY_SEARCHED_ATTRIBUTES.has(slug)) continue;

      const [value = ""] = values;
      // A category's value is a slug, shown by its name.
      fields[slug] =
        rows.get(slug)?.valueType === AttributeValueType.CATEGORY
          ? rows.get(value)?.name
          : value;
    }

    return Object.entries(fields).flatMap(([field, value]) =>
      this.joinRanges(
        terms.flatMap((term) => this.findMatchRanges(field, value, term)),
      ),
    );
  }

  /** The match ranges of every named field against a lowercased term. */
  public matchRangesOf(
    fields: Record<string, null | string | undefined>,
    term: null | string,
  ): GraphQLData<LibraryMatchType>[] {
    return Object.entries(fields).flatMap(([field, value]) =>
      this.findMatchRanges(field, value, term),
    );
  }
}
