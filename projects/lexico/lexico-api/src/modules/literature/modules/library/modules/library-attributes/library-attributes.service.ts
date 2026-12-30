import { Injectable } from "@nestjs/common";

import {
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FACETS,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_FACETS,
} from "@codebase/interface";
import { InjectRepository, type Repository, Text } from "@codebase/lexico-db";
import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";

import {
  LIBRARY_ATTRIBUTES,
  LIBRARY_ERAS,
  LIBRARY_METRICS,
  LIBRARY_OPERATORS,
  LIBRARY_ROOTS,
  LIBRARY_ROW_DEFAULTS,
  LIBRARY_VALUES_SORT,
  LIBRARY_VALUES_SQL,
} from "./library-attributes.constants";

import type { LibraryValueRow } from "./library-attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute, Attributes } from "@codebase/interface/attributes";

/**
 * Lists everything a library query can name, its values read from the DuckLake
 * copies and kept until they change.
 */
@Injectable()
export class LibraryAttributesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Text)
    private readonly textRepository: Repository<Text>,
    private readonly analyticalIngestService: AnalyticalIngestService,
    analyticalAnswersService: AnalyticalAnswersService,
  ) {
    this.findAll = analyticalAnswersService.keep(
      textRepository.manager.dataSource,
      async () => this.build(),
    );
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Every row, metric and limit, rebuilt once the copies change. */
  public readonly findAll: () => Promise<GraphQLData<Attributes>>;

  // 🔏 Private Methods

  /** Each attribute's row, under its root. */
  private attributeRows(): GraphQLData<Attribute>[] {
    return LIBRARY_ROOTS.flatMap((parent) =>
      LIBRARY_ATTRIBUTES.filter(({ root }) => root === parent.slug).map(
        ({ operators, root, uses, ...definition }, index) => ({
          ...LIBRARY_ROW_DEFAULTS,
          ...definition,
          isFilterable: true,
          isGroupable: uses.includes("group"),
          isSelectable: uses.includes("select"),
          isSortable: uses.includes("sort"),
          operators: [
            ...(operators ?? LIBRARY_OPERATORS[definition.valueType]),
          ],
          parents: [{ order: index + 1, slug: root }],
        }),
      ),
    );
  }

  /** Every row as the copies hold it now. */
  private async build(): Promise<GraphQLData<Attributes>> {
    const values = await this.analyticalIngestService.query<LibraryValueRow>(
      this.textRepository.manager.dataSource,
      { sort: LIBRARY_VALUES_SORT, sql: LIBRARY_VALUES_SQL },
    );

    return {
      attributes: [
        ...LIBRARY_ROOTS.map((root) => ({ ...LIBRARY_ROW_DEFAULTS, ...root })),
        ...this.attributeRows(),
        ...this.valueRows([...LIBRARY_ERAS, ...values]),
      ],
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFacets: GROUPING_MAXIMUM_FACETS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingFacets: SORTING_MAXIMUM_FACETS,
      },
      metrics: [...LIBRARY_METRICS],
    };
  }

  /** Each value's row, in its place under its attribute. */
  private valueRows(
    values: readonly LibraryValueRow[],
  ): GraphQLData<Attribute>[] {
    return LIBRARY_ATTRIBUTES.flatMap((attribute) =>
      values
        .filter((value) => value.attribute === attribute.slug)
        .map(({ name, note, slug }, index) => ({
          ...LIBRARY_ROW_DEFAULTS,
          isFilterable: true,
          name,
          note: note ?? "",
          parents: [{ order: index + 1, slug: attribute.slug }],
          slug,
        })),
    );
  }

  // 🌎 Public Methods
}
