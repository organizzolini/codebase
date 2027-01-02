import {
  BaseEntity,
  ChildEntity,
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  TableInheritance,
} from "typeorm";

import {
  adjectiveDegreeValues,
  adverbDegrees,
  adverbTypes,
  inflectionDeclensionValues,
  nounGenders,
  prepositionCases,
  verbConjugationValues,
} from "../../dictionary.constants";

import type {
  AdjectiveDeclension,
  AdjectiveDegree,
  AdverbDegree,
  AdverbType,
  NounDeclension,
  NounGender,
  PrepositionCase,
  VerbConjugation,
} from "../../dictionary.types";
import type { Lexeme } from "../lexeme/lexeme.entities";

// 🧬 Entities

/**
 * Base single-table-inheritance entity for inflection metadata.
 */
@Entity({
  comment:
    "Abstract base table for grammatical inflection metadata using single-table inheritance",
  name: "inflections",
})
@TableInheritance({ column: { name: "type", type: "text" } })
export class Inflection extends BaseEntity {
  @PrimaryColumn({
    comment:
      "Primary key, a uuidv7 the database assigns on insert; discriminator column 'type' selects the child entity",
    default: () => "uuidv7()",
    type: "uuid",
  })
  id!: string;

  /** The lexeme this inflection metadata belongs to. */
  @JoinColumn()
  @OneToOne("Lexeme", "inflection", {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  lexeme!: Lexeme;
}

/**
 * Inflection metadata for adjective lexemes.
 */
@ChildEntity("adjective")
export class AdjectiveInflection extends Inflection {
  @Column({
    comment: "Adjective declension class (first/second or third)",
    default: "",
    enum: inflectionDeclensionValues,
    type: "enum",
  })
  declension!: AdjectiveDeclension;

  @Column({
    comment: "Degree of comparison (positive, comparative, superlative)",
    default: "positive",
    enum: adjectiveDegreeValues,
    type: "enum",
  })
  degree!: AdjectiveDegree;
}

/**
 * Inflection metadata for adverb lexemes.
 */
@ChildEntity("adverb")
export class AdverbInflection extends Inflection {
  @Column({
    comment: "Functional type of the adverb (descriptive or conjunctional)",
    default: "",
    enum: adverbTypes,
    type: "enum",
  })
  adverbType!: AdverbType;

  @Column({
    comment: "Degree of comparison (positive, comparative, superlative)",
    default: "positive",
    enum: adverbDegrees,
    type: "enum",
  })
  degree!: AdverbDegree;
}

/**
 * Inflection metadata for noun lexemes.
 */
@ChildEntity("noun")
export class NounInflection extends Inflection {
  @Column({
    comment: "Noun declension class (first through fifth)",
    default: "",
    enum: inflectionDeclensionValues,
    type: "enum",
  })
  declension!: NounDeclension;

  @Column({
    comment: "Grammatical gender (masculine, feminine, neuter)",
    default: "",
    enum: nounGenders,
    type: "enum",
  })
  gender!: NounGender;
}

/**
 * Inflection metadata for preposition lexemes.
 */
@ChildEntity("preposition")
export class PrepositionInflection extends Inflection {
  @Column({
    comment:
      "Grammatical case governed by the preposition (accusative or ablative)",
    default: "",
    enum: prepositionCases,
    type: "enum",
  })
  case!: PrepositionCase;

  @Column("text", {
    comment: "Additional inflection notes",
    nullable: true,
  })
  other?: string;
}

/**
 * Inflection marker for lexemes that do not vary by inflection.
 */
@ChildEntity("uninflected")
export class UninflectedInflection extends Inflection {}

/**
 * Inflection metadata for verb lexemes.
 */
@ChildEntity("verb")
export class VerbInflection extends Inflection {
  @Column({
    comment: "Verb conjugation class (first through fourth)",
    default: "",
    enum: verbConjugationValues,
    type: "enum",
  })
  conjugation!: VerbConjugation;

  @Column("text", {
    comment: "Additional inflection notes",
    nullable: true,
  })
  other?: string;
}
