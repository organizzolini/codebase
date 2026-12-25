import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  QueryStrip,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";

import {
  DICTIONARY_ATTRIBUTES,
  DICTIONARY_SORTS,
  TEXT_OPERATORS,
} from "./catalog.constants";

import type { DictionaryCatalogEntity } from "./catalog.entities";
import type { DictionaryAttributeDefinition } from "./catalog.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary's catalog from its one list of attributes.
 */
@Injectable()
export class CatalogService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(ConfigService) private readonly configuration: ConfigService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the service that reads meanings is set up. */
  private isMeaningOffered(): boolean {
    return ["OPENROUTER_API_KEY", "OPENROUTER_EMBEDDING_MODEL"].every((name) =>
      Boolean(this.configuration.get<string>(name)),
    );
  }

  /** A discrete attribute matches options; a filterable other one, text. */
  private operatorsOf({
    options,
    slug,
    strips,
  }: DictionaryAttributeDefinition): ConditionOperator[] {
    if (options) {
      return [ConditionOperator.IS, ConditionOperator.ANY];
    }

    if (!strips.includes(QueryStrip.FILTER)) return [];

    return slug === "translation" && this.isMeaningOffered()
      ? [...TEXT_OPERATORS, ConditionOperator.MEANS]
      : [...TEXT_OPERATORS];
  }

  // 🌎 Public Methods

  /** Every attribute and sort, and the limits of a query. */
  public catalog(): GraphQLData<DictionaryCatalogEntity> {
    return {
      attributes: DICTIONARY_ATTRIBUTES.map((attribute) => ({
        ...attribute,
        isDiscrete: attribute.options !== undefined,
        isNumeric: false,
        operators: this.operatorsOf(attribute),
        options: [...(attribute.options ?? [])],
      })),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      sorts: [...DICTIONARY_SORTS],
    };
  }
}
