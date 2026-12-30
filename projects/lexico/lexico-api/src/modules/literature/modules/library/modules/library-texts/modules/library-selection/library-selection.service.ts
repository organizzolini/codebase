import { Inject, Injectable } from "@nestjs/common";

import { QueryPropertiesService } from "@codebase/interface";

import { LibraryMapService } from "../../../library-requests/modules/library-map/library-map.service";

import type { LibraryRequest } from "../../../library-requests/library-requests.types";
import type { LibraryTextsRow } from "./library-selection.types";
import type { GraphQLData, HeadingProperty } from "@codebase/interface";
import type { QuerySqlPaginationQuery } from "@codebase/persistence";

/**
 * Says which attributes a query shows of each text, and reads them from a
 * page's rows.
 */
@Injectable()
export class LibrarySelectionService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryMapService)
    private readonly libraryMapService: LibraryMapService,
    private readonly queryPropertiesService: QueryPropertiesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The columns of an attribute's terms: none for a property, which the page reads from its entity. */
  private namedTermsOf(slug: string): [name: string, term: string][] {
    return this.libraryMapService
      .termsOf(slug)
      .map((term, index) => [`${slug}_${String(index)}`, term]);
  }

  // 🌎 Public Methods

  /** What a page reads for the attributes shown, and for every text. */
  public columnsOf(
    shown: readonly string[],
  ): Pick<QuerySqlPaginationQuery, "columns" | "properties"> {
    const terms: [name: string, term: string][] = [
      ["slug", "texts.slug"],
      ["title", "texts.title"],
      ...shown.flatMap((slug) => this.namedTermsOf(slug)),
    ];

    return {
      columns: Object.fromEntries(
        terms.map(([name, term]) => [name, (): string => term]),
      ),
      properties: shown.filter((slug) => this.namedTermsOf(slug).length === 0),
    };
  }

  /** The attributes shown as filters write their values, none when unknown. */
  public propertiesOf(
    row: LibraryTextsRow,
    shown: readonly string[],
  ): GraphQLData<HeadingProperty>[] {
    return shown.map((slug) => {
      const property = row[slug];
      if (Array.isArray(property)) return { slug, values: property };

      const values = this.namedTermsOf(slug).map(([name]) => row[name] ?? null);

      return {
        slug,
        // An open side of years is empty.
        values: values.every((value) => value === null)
          ? []
          : values.map((value) => String(value ?? "")),
      };
    });
  }

  /** The attributes selected, less an entity and its properties that an opened heading shows. */
  public shownOf({
    attributes,
    path,
    selection,
  }: Pick<LibraryRequest, "attributes" | "path" | "selection">): string[] {
    const opened = path.map(({ field }) => field);
    const described = new Set(
      attributes.flatMap(({ properties, slug }) =>
        properties?.length ? [slug, ...properties] : [],
      ),
    );

    return [...selection].filter(
      (slug) =>
        !described.has(slug) ||
        this.queryPropertiesService.facetOf(slug, opened, attributes) ===
          undefined,
    );
  }
}
