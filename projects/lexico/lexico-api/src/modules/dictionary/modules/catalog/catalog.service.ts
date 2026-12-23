import { Injectable } from "@nestjs/common";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  QueryStrip,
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

  public constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A discrete attribute matches options; a filterable other one, text. */
  private operatorsOf({
    options,
    strips,
  }: DictionaryAttributeDefinition): ConditionOperator[] {
    if (options) {
      return [ConditionOperator.IS];
    }

    return strips.includes(QueryStrip.FILTER) ? [...TEXT_OPERATORS] : [];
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
      },
      sorts: [...DICTIONARY_SORTS],
    };
  }
}
