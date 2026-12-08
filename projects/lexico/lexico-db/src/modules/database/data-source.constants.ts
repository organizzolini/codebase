import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";

import { Migration1791164926316 } from "../../../migrations/1791164926316-migration";
import { Migration1792000000000 } from "../../../migrations/1792000000000-migration";
import { Migration1794720814951 } from "../../../migrations/1794720814951-migration";
import { Migration1796500000000 } from "../../../migrations/1796500000000-migration";
import { Migration1796600000000 } from "../../../migrations/1796600000000-migration";
import { AdjectivalForm } from "../dictionary/modules/forms/adjectival-form.entities";
import { AdverbForm } from "../dictionary/modules/forms/adverb-form.entities";
import { FiniteVerbForm } from "../dictionary/modules/forms/finite-verb-form.entities";
import { Form } from "../dictionary/modules/forms/form.entities";
import { GerundForm } from "../dictionary/modules/forms/gerund-form.entities";
import { InfinitiveForm } from "../dictionary/modules/forms/infinitive-form.entities";
import { NominalForm } from "../dictionary/modules/forms/nominal-form.entities";
import { ParticipleForm } from "../dictionary/modules/forms/participle-form.entities";
import { SupineForm } from "../dictionary/modules/forms/supine-form.entities";
import { AdjectiveInflection } from "../dictionary/modules/inflections/adjective-inflection.entities";
import { AdverbInflection } from "../dictionary/modules/inflections/adverb-inflection.entities";
import { Inflection } from "../dictionary/modules/inflections/inflection.entities";
import { NounInflection } from "../dictionary/modules/inflections/noun-inflection.entities";
import { PrepositionInflection } from "../dictionary/modules/inflections/preposition-inflection.entities";
import { UninflectedInflection } from "../dictionary/modules/inflections/uninflected.entities";
import { VerbInflection } from "../dictionary/modules/inflections/verb-inflection.entities";
import { Lexeme } from "../dictionary/modules/lexemes/lexeme.entities";
import { PrincipalPart } from "../dictionary/modules/lexemes/principal-part.entities";
import { Pronunciation } from "../dictionary/modules/lexemes/pronunciation.entities";
import { Translation } from "../dictionary/modules/lexemes/translation.entities";
import { WordForm } from "../dictionary/modules/words/word-form.entities";
import { WordLexeme } from "../dictionary/modules/words/word-lexeme.entities";
import { Word } from "../dictionary/modules/words/word.entities";
import { Author } from "../literature/author.entities";
import { Line } from "../literature/line.entities";
import { Text } from "../literature/text.entities";
import { Token } from "../literature/token.entities";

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
] as const;

/** Every migration, for the test harness; the runtime runs none. */
export const LEXICO_DATABASE_MIGRATIONS = [
  Migration1791164926316,
  Migration1792000000000,
  Migration1794720814951,
  Migration1796500000000,
  Migration1796600000000,
] as const;

/** TypeORM migration source: reads `LEXICO_POSTGRES_*`, never synchronizes. */
export const databaseDataSource = createDataSource({
  entities: [...DATABASE_ENTITIES],
  migrations: ["migrations/*.ts"],
  project: DATABASE_PROJECT,
});
