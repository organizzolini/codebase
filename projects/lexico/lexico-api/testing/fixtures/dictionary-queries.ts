import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";

import { InferenceService } from "@codebase/inference";
import {
  type ConditionOperator,
  GraphqlServerService,
  PaginationInput,
  QueryInput,
  QueryPathsService,
  QueryRootsService,
} from "@codebase/interface";
import { QueryEmbedding, type Repository } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import {
  AnalyticalIngestService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
} from "@codebase/persistence";

import { AttributesService } from "../../src/modules/dictionary/modules/attributes/attributes.service";
import { DictionaryFilteringService } from "../../src/modules/dictionary/modules/dictionary-filtering/dictionary-filtering.service";
import { DictionaryMapService } from "../../src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-map/dictionary-map.service";
import { DictionaryTextService } from "../../src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/dictionary-text.service";
import { DictionaryTiersService } from "../../src/modules/dictionary/modules/dictionary-filtering/modules/dictionary-text/modules/dictionary-tiers/dictionary-tiers.service";
import { MeaningService } from "../../src/modules/dictionary/modules/dictionary-filtering/modules/meaning/meaning.service";
import { DictionaryRankingService } from "../../src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "../../src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service";
import { DictionaryRequestsService } from "../../src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service";
import { MacronsService } from "../../src/modules/dictionary/modules/macrons/macrons.service";
import { SearchMatchingService } from "../../src/modules/dictionary/modules/search-matching/search-matching.service";
import { LexemesService } from "../../src/modules/lexemes/lexemes.service";
import { FormsService } from "../../src/modules/lexemes/modules/forms/forms.service";
import { InflectionsService } from "../../src/modules/lexemes/modules/inflections/inflections.service";
import { LexemeDetailsService } from "../../src/modules/lexemes/modules/lexeme-details/lexeme-details.service";
import { LexemeQueriesService } from "../../src/modules/lexemes/modules/lexeme-queries/lexeme-queries.service";
import { QueryErrorsService } from "../../src/modules/queries/modules/query-errors/query-errors.service";
import { QueryFiltersService } from "../../src/modules/queries/modules/query-filters/query-filters.service";
import { QueriesService } from "../../src/modules/queries/queries.service";

import type { Provider } from "@nestjs/common";

/** What the lemma and facet services are built from, besides the repository. */
export const DICTIONARY_PROVIDERS: Provider[] = [
  AnalyticalIngestService,
  AttributesService,
  QueryErrorsService,
  QueryFiltersService,
  DictionaryFilteringService,
  DictionaryMapService,
  DictionaryRankingService,
  DictionaryRequestsService,
  DictionarySelectionService,
  DictionaryTextService,
  DictionaryTiersService,
  FormsService,
  GraphqlServerService,
  InflectionsService,
  LexemeDetailsService,
  LexemesService,
  MacronsService,
  MeaningService,
  QueriesService,
  QueryPathsService,
  QueryRootsService,
  QuerySqlEntityService,
  QuerySqlFilteringService,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
  QuerySqlPropertiesService,
  QuerySqlSelectingService,
  QuerySqlSortingService,
  SearchMatchingService,
  {
    provide: LexemeQueriesService,
    useValue: createMock<LexemeQueriesService>(),
  },
  // No query here searches by meaning unless a test sets the service up.
  { provide: ConfigService, useValue: new ConfigService({}) },
  { provide: InferenceService, useValue: createMock<InferenceService>() },
  { provide: LoggerService, useValue: createMock<LoggerService>() },
  {
    provide: getRepositoryToken(QueryEmbedding),
    useValue: createMock<Repository<QueryEmbedding>>(),
  },
];

/** A query of one large page, with whatever else is given. */
export function query(input: object = {}): QueryInput {
  const result = new QueryInput();
  result.pagination = Object.assign(new PaginationInput(), {
    page: 1,
    size: 100,
  });

  return Object.assign(result, input);
}

/** A condition node. */
export function where(
  field: string,
  operator: ConditionOperator,
  ...values: string[]
): object {
  return { condition: { field, operator, values } };
}
