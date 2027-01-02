import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1791164926316 } from "../../../migrations/1791164926316-migration";
import { Migration1792000000000 } from "../../../migrations/1792000000000-migration";
import { Migration1794720814951 } from "../../../migrations/1794720814951-migration";
import { Migration1796500000000 } from "../../../migrations/1796500000000-migration";
import { Migration1796600000000 } from "../../../migrations/1796600000000-migration";
import { Migration1796700000000 } from "../../../migrations/1796700000000-migration";
import { Migration1798200000000 } from "../../../migrations/1798200000000-migration";
import { Migration1798300000000 } from "../../../migrations/1798300000000-migration";
import { Migration1798400000000 } from "../../../migrations/1798400000000-migration";
import { Migration1798500000000 } from "../../../migrations/1798500000000-migration";
import { Migration1798600000000 } from "../../../migrations/1798600000000-migration";
import { Migration1798700000000 } from "../../../migrations/1798700000000-migration";
import {
  LexemeEmbedding,
  QueryEmbedding,
} from "../dictionary/modules/embedding/embedding.entities";
import {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  Form,
  GerundForm,
  InfinitiveForm,
  NominalForm,
  ParticipleForm,
  SupineForm,
} from "../dictionary/modules/form/form.entities";
import { AdjectiveInflection } from "../dictionary/modules/inflection/adjective-inflection.entities";
import { AdverbInflection } from "../dictionary/modules/inflection/adverb-inflection.entities";
import { Inflection } from "../dictionary/modules/inflection/inflection.entities";
import { NounInflection } from "../dictionary/modules/inflection/noun-inflection.entities";
import { PrepositionInflection } from "../dictionary/modules/inflection/preposition-inflection.entities";
import { UninflectedInflection } from "../dictionary/modules/inflection/uninflected.entities";
import { VerbInflection } from "../dictionary/modules/inflection/verb-inflection.entities";
import { Lexeme } from "../dictionary/modules/lexeme/lexeme.entities";
import { PrincipalPart } from "../dictionary/modules/lexeme/principal-part.entities";
import { Pronunciation } from "../dictionary/modules/lexeme/pronunciation.entities";
import { Translation } from "../dictionary/modules/lexeme/translation.entities";
import { WordForm } from "../dictionary/modules/word/word-form.entities";
import { WordLexeme } from "../dictionary/modules/word/word-lexeme.entities";
import { Word } from "../dictionary/modules/word/word.entities";
import {
  LibrarySource,
  LibraryText,
  WiktionaryPage,
} from "../ingestion/ingestion.entities";
import { Author, Line, Text, Token } from "../literature/literature.entities";

import { DATABASE_PROJECT } from "./database.constants";

// 🔐 Private Constants

// 🔑 Public Constants

export const DATABASE_ENTITIES = [
  Lexeme,
  Inflection,
  NounInflection,
  VerbInflection,
  AdjectiveInflection,
  AdverbInflection,
  PrepositionInflection,
  UninflectedInflection,
  PrincipalPart,
  Pronunciation,
  Word,
  Translation,
  Form,
  NominalForm,
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  InfinitiveForm,
  ParticipleForm,
  GerundForm,
  SupineForm,
  WordForm,
  WordLexeme,
  Author,
  Text,
  Line,
  Token,
  LexemeEmbedding,
  QueryEmbedding,
  WiktionaryPage,
  LibrarySource,
  LibraryText,
] as const;

/** Every migration, applied at start and by the test harness. */
export const LEXICO_DATABASE_MIGRATIONS = [
  Migration1791164926316,
  Migration1792000000000,
  Migration1794720814951,
  Migration1796500000000,
  Migration1796600000000,
  Migration1796700000000,
  Migration1798200000000,
  Migration1798300000000,
  Migration1798400000000,
  Migration1798500000000,
  Migration1798600000000,
  Migration1798700000000,
] as const;

/** TypeORM migration source: reads `LEXICO_POSTGRES_*`, never synchronizes. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
