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
import { Migration1798800000000 } from "../../../migrations/1798800000000-migration";
import { Form } from "../dictionary/modules/form/form.entities";
import { AdjectivalForm } from "../dictionary/modules/form/modules/adjectival-form/adjectival-form.entities";
import { AdverbForm } from "../dictionary/modules/form/modules/adverb-form/adverb-form.entities";
import { FiniteVerbForm } from "../dictionary/modules/form/modules/finite-verb-form/finite-verb-form.entities";
import { GerundForm } from "../dictionary/modules/form/modules/gerund-form/gerund-form.entities";
import { InfinitiveForm } from "../dictionary/modules/form/modules/infinitive-form/infinitive-form.entities";
import { NominalForm } from "../dictionary/modules/form/modules/nominal-form/nominal-form.entities";
import { ParticipleForm } from "../dictionary/modules/form/modules/participle-form/participle-form.entities";
import { SupineForm } from "../dictionary/modules/form/modules/supine-form/supine-form.entities";
import { AdjectiveInflection } from "../dictionary/modules/inflection/adjective-inflection.entities";
import { AdverbInflection } from "../dictionary/modules/inflection/adverb-inflection.entities";
import { Inflection } from "../dictionary/modules/inflection/inflection.entities";
import { NounInflection } from "../dictionary/modules/inflection/noun-inflection.entities";
import { PrepositionInflection } from "../dictionary/modules/inflection/preposition-inflection.entities";
import { UninflectedInflection } from "../dictionary/modules/inflection/uninflected-inflection.entities";
import { VerbInflection } from "../dictionary/modules/inflection/verb-inflection.entities";
import { LexemeEmbedding } from "../dictionary/modules/lexeme-embedding/lexeme-embedding.entities";
import { Lexeme } from "../dictionary/modules/lexeme/lexeme.entities";
import { PrincipalPart } from "../dictionary/modules/lexeme/principal-part.entities";
import { Pronunciation } from "../dictionary/modules/lexeme/pronunciation.entities";
import { Translation } from "../dictionary/modules/lexeme/translation.entities";
import { QueryEmbedding } from "../dictionary/modules/query-embedding/query-embedding.entities";
import { WiktionaryPage } from "../dictionary/modules/wiktionary-page/wiktionary-page.entities";
import { WordForm } from "../dictionary/modules/word/word-form.entities";
import { WordLexeme } from "../dictionary/modules/word/word-lexeme.entities";
import { Word } from "../dictionary/modules/word/word.entities";
import { Author } from "../literature/modules/author/author.entities";
import { LibrarySource } from "../literature/modules/library-source/library-source.entities";
import { LibraryText } from "../literature/modules/library-text/library-text.entities";
import { Line } from "../literature/modules/line/line.entities";
import { Text } from "../literature/modules/text/text.entities";
import { Token } from "../literature/modules/token/token.entities";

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
  Migration1798800000000,
] as const;

/** TypeORM migration source: reads `LEXICO_POSTGRES_*`, never synchronizes. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
