import { createMock } from "@golevelup/ts-vitest";

import {
  type ConditionOperator,
  GraphqlServerService,
  PaginationInput,
  QueryInput,
} from "@codebase/interface";

import { CatalogService } from "../../src/modules/dictionary/modules/catalog/catalog.service";
import { DictionaryFilterSqlService } from "../../src/modules/dictionary/modules/dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRankingService } from "../../src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "../../src/modules/dictionary/modules/dictionary-lemmas/modules/dictionary-selection/dictionary-selection.service";
import { DictionaryRequestsService } from "../../src/modules/dictionary/modules/dictionary-requests/dictionary-requests.service";
import { MacronsService } from "../../src/modules/dictionary/modules/search/modules/macrons/macrons.service";
import { SearchMatchingService } from "../../src/modules/dictionary/modules/search/modules/search-matching/search-matching.service";
import { LexemesService } from "../../src/modules/lexemes/lexemes.service";
import { FormsService } from "../../src/modules/lexemes/modules/forms/forms.service";
import { InflectionsService } from "../../src/modules/lexemes/modules/inflections/inflections.service";
import { LexemeDetailsService } from "../../src/modules/lexemes/modules/lexeme-details/lexeme-details.service";
import { LexemeQueriesService } from "../../src/modules/lexemes/modules/lexeme-queries/lexeme-queries.service";

import type { Provider } from "@nestjs/common";

/** What the lemma and level services are built from, besides the repository. */
export const DICTIONARY_PROVIDERS: Provider[] = [
  CatalogService,
  DictionaryFilterSqlService,
  DictionaryRankingService,
  DictionaryRequestsService,
  DictionarySelectionService,
  FormsService,
  GraphqlServerService,
  InflectionsService,
  LexemeDetailsService,
  LexemesService,
  MacronsService,
  SearchMatchingService,
  {
    provide: LexemeQueriesService,
    useValue: createMock<LexemeQueriesService>(),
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
