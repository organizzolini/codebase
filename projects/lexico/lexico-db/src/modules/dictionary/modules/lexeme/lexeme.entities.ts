/* cspell:words ltrim */

import { Column, Entity, Index, OneToMany, OneToOne, Unique } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/database.constants";
import { partsOfSpeech } from "../../dictionary.constants";
import { Form } from "../form/form.entities";
import { Inflection } from "../inflection/inflection.entities";
import { WordLexeme } from "../word/word-lexeme.entities";

import { PrincipalPart } from "./principal-part.entities";
import { Pronunciation } from "./pronunciation.entities";
import { Translation } from "./translation.entities";

import type { PartOfSpeech } from "../../dictionary.types";

// 🧬 Entities

/**
 * A normalized Latin dictionary entry and its related linguistic data.
 */
@Entity({
  comment:
    "A dictionary entry representing a Latin word form with its translations, principal parts, pronunciation, and inflection data",
  name: "lexemes",
})
@Unique("lexemes_natural_key", ["lemma", "disambiguator"])
export class Lexeme extends PostgresqlDeletableEntity {
  /** The lemma as lists sort it: without case, macrons, ligatures or a leading hyphen. */
  // VIRTUAL, like `firstLetter` below.
  @Column({
    asExpression:
      "ltrim(replace(replace(translate(lower(lemma), 'āēīōūȳăĕĭŏŭäëïöüÿ', 'aeiouyaeiouaeiouy'), 'æ', 'ae'), 'œ', 'oe'), '-')",
    comment:
      "Lemma as lists sort it: lower case, without macrons or a leading hyphen",
    generatedType: "STORED",
    nullable: true,
    type: "text",
  })
  alphabetical!: null | string;

  @Column("bigint", {
    comment:
      "Disambiguation index when multiple entries share the same lemma (0-based)",
    default: 0,
  })
  disambiguator!: number;

  @Column("text", {
    comment: "Etymology of the word (Latin or Greek origin)",
    nullable: true,
  })
  etymology?: string;

  /** The lemma's first letter, without macrons or case; null without a letter. */
  // The column is VIRTUAL, but TypeORM's Postgres driver reads every generated column as STORED.
  @Column({
    asExpression:
      "substring(translate(lower(pg_catalog.normalize(lemma, 'NFD')), 'æœ', 'ao') from '[a-z]')",
    comment: "First letter of the lemma, without macrons or case",
    generatedType: "STORED",
    nullable: true,
    type: "text",
  })
  firstLetter!: null | string;

  @OneToMany(() => Form, (form) => form.lexeme, {
    cascade: true,
    onDelete: "CASCADE",
  })
  forms!: Form[];

  /** How many library tokens are spelled as one of its words. */
  @Column("bigint", {
    comment: "Number of library tokens linked to the lemma's words",
    default: 0,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  frequency!: number;

  @OneToOne(() => Inflection, (inflection) => inflection.lexeme, {
    cascade: true,
    nullable: true,
  })
  inflection?: Inflection | null;

  @Column("text", {
    comment: "Dictionary headword (lemma), e.g. 'amō'",
  })
  @Index()
  lemma!: string;

  @Column({
    comment: "Grammatical part of speech",
    enum: partsOfSpeech,
    type: "enum",
  })
  @Index()
  partOfSpeech!: PartOfSpeech;

  @OneToMany(() => PrincipalPart, "lexeme", {
    cascade: true,
    onDelete: "CASCADE",
  })
  principalParts!: PrincipalPart[];

  @OneToMany(() => Pronunciation, "lexeme", {
    cascade: true,
    onDelete: "CASCADE",
  })
  pronunciations?: null | Pronunciation[];

  @OneToMany(() => Translation, (translation) => translation.lexeme, {
    cascade: true,
    nullable: true,
    onDelete: "CASCADE",
  })
  translations?: null | Translation[];

  /** Junction rows linking this lexeme to its word strings. */
  @OneToMany("WordLexeme", "lexeme", { onDelete: "CASCADE" })
  wordLexemes?: WordLexeme[];
}
