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

import { DictionaryErrorsService } from "../dictionary-requests/modules/dictionary-errors/dictionary-errors.service";

import {
  ATTRIBUTE_ROWS,
  DICTIONARY_ATTRIBUTES,
  OTHER_HEADING,
} from "./attributes.constants";

import type { DictionaryAttributesEntity } from "./attributes.entities";
import type { DictionaryOptionDefinition } from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type { GraphQLError } from "graphql";

/**
 * Serves everything a dictionary query can name, from its one list of attributes.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(ConfigService) private readonly configuration: ConfigService,
    @Inject(DictionaryErrorsService)
    private readonly dictionaryErrorsService: DictionaryErrorsService,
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

  /** The options a heading of an attribute may name, `other` last. */
  public headingOptionsOf(
    attribute: string,
  ): readonly DictionaryOptionDefinition[] {
    const options = DICTIONARY_ATTRIBUTES.find(
      ({ slug }) => slug === attribute,
    )?.options;

    return options ? [...options, OTHER_HEADING] : [];
  }

  /** A known slug used wrongly is bad input; an unknown one is `missing`. */
  public refusalOf(
    slug: string,
    misuse: string,
    missing: GraphQLError,
  ): GraphQLError {
    const isKnown =
      slug === OTHER_HEADING.slug ||
      ATTRIBUTE_ROWS.some((row) => row.slug === slug);

    return isKnown ? this.dictionaryErrorsService.badInput(misuse) : missing;
  }
}
