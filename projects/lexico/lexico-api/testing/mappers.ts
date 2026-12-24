import { GraphqlServerService } from "@codebase/interface";

import { SearchMatchingService } from "../src/modules/dictionary/modules/search/modules/search-matching/search-matching.service";
import { LexemesService } from "../src/modules/lexemes/lexemes.service";
import { FormsService } from "../src/modules/lexemes/modules/forms/forms.service";
import { InflectionsService } from "../src/modules/lexemes/modules/inflections/inflections.service";
import { LexemeDetailsService } from "../src/modules/lexemes/modules/lexeme-details/lexeme-details.service";
import { LexemeQueriesService } from "../src/modules/lexemes/modules/lexeme-queries/lexeme-queries.service";
import { LibraryQueryService } from "../src/modules/literature/modules/library/modules/library-query/library-query.service";
import { LiteratureMappingService } from "../src/modules/literature/modules/literature-mapping/literature-mapping.service";
import { WordFormsService } from "../src/modules/words/modules/word-forms/word-forms.service";
import { WordLexemesService } from "../src/modules/words/modules/word-lexemes/word-lexemes.service";
import { WordLookupsService } from "../src/modules/words/modules/word-lookups/word-lookups.service";
import { WordsService } from "../src/modules/words/words.service";

import { createRepositoryMock } from "./mocks";

import type { Lexeme, Word, WordForm, WordLexeme } from "@codebase/lexico-db";

/** A lexemes service whose repository is a mock, for its mapping alone. */
export function createLexemesMapper(): LexemesService {
  const graphqlServerService = new GraphqlServerService();
  return new LexemesService(
    new LexemeQueriesService(createRepositoryMock<Lexeme>()),
    new FormsService(),
    new InflectionsService(),
    new LexemeDetailsService(graphqlServerService),
    graphqlServerService,
  );
}

/** A library query service over a literature mapper. */
export function createLibraryQuery(): LibraryQueryService {
  return new LibraryQueryService(createLiteratureMapper());
}

/** A literature mapping service over a words service whose repositories are mocks. */
export function createLiteratureMapper(): LiteratureMappingService {
  return new LiteratureMappingService(
    createWordsMapper(),
    new GraphqlServerService(),
  );
}

/** A search matching service over a lexemes mapper. */
export function createSearchMatcher(): SearchMatchingService {
  return new SearchMatchingService(
    createLexemesMapper(),
    new GraphqlServerService(),
  );
}

/** A word-forms service whose repository is a mock, for its mapping alone. */
export function createWordFormsMapper(): WordFormsService {
  return new WordFormsService(
    createRepositoryMock<WordForm>(),
    new FormsService(),
    new GraphqlServerService(),
  );
}

/** A word-lexemes service whose repository is a mock, for its mapping alone. */
export function createWordLexemesMapper(): WordLexemesService {
  return new WordLexemesService(
    createRepositoryMock<WordLexeme>(),
    createLexemesMapper(),
    new GraphqlServerService(),
  );
}

/** A words service whose repositories are mocks, for its mapping alone. */
export function createWordsMapper(): WordsService {
  return new WordsService(
    new WordLookupsService(
      createRepositoryMock<Word>(),
      createRepositoryMock<WordForm>(),
      createRepositoryMock<WordLexeme>(),
    ),
    createWordFormsMapper(),
    createWordLexemesMapper(),
    new GraphqlServerService(),
  );
}
