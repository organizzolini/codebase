import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";

import { ATTRIBUTE_ROWS } from "./attributes.constants";

import type { DictionaryAttributesEntity } from "./attributes.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves everything a dictionary query can name, from its one list of attributes.
 */
@Injectable()
export class AttributesService {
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

  // 🌎 Public Methods

  /** Every row and limit, `means` offered on translation when set up. */
  public findAll(): GraphQLData<DictionaryAttributesEntity> {
    const isMeaningOffered = this.isMeaningOffered();

    return {
      attributes: ATTRIBUTE_ROWS.map((row) =>
        isMeaningOffered && row.slug === "translation"
          ? { ...row, operators: [...row.operators, ConditionOperator.MEANS] }
          : row,
      ),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      metrics: [],
    };
  }
}
