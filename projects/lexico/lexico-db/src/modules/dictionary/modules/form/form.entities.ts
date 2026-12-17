import {
  ChildEntity,
  Column,
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  TableInheritance,
} from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import {
  formCaseValues,
  formDegreeValues,
  formGenderValues,
  formGerundCaseValues,
  formMoodValues,
  formNonFiniteTenseValues,
  formNumberValues,
  formPersonValues,
  formSupineCaseValues,
  formTenseValues,
  formVoiceValues,
} from "../../dictionary.constants";

import type {
  FormCase,
  FormDegree,
  FormGender,
  FormGerundCase,
  FormMood,
  FormNonFiniteTense,
  FormNumber,
  FormPerson,
  FormSupineCase,
  FormTense,
  FormVoice,
} from "../../dictionary.types";
import type { Lexeme } from "../lexeme/lexeme.entities";
import type { WordForm } from "../word/word-form.entities";

// 🧬 Entities

/**
 * Base single-table-inheritance entity for all lexical forms.
 *
 * Keyed on its id, deliberately: every single-table-inheritance subclass shares this table and its key, and no content key fits them all, so a merge duplicates forms across databases.
 */
@Entity({
  comment:
    "Abstract base table for normalized inflected forms using single-table inheritance",
  name: "forms",
})
@Index("forms_natural_key", ["id"], { unique: true })
@TableInheritance({ column: { name: "type", type: "text" } })
export class Form extends PostgresqlDeletableEntity {
  @Index()
  @ManyToOne("Lexeme", "forms", {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  lexeme!: Lexeme;

  // Inverse side of WordForm.form
  @OneToMany("WordForm", "form")
  wordForms!: WordForm[];
}

/** A declined form for an adjective (gender + case + number). */
@ChildEntity("adjectival")
export class AdjectivalForm extends Form {
  @Column({
    comment: "Grammatical case of this form",
    enum: formCaseValues,
    name: "form_case",
    type: "enum",
  })
  case!: FormCase;

  @Column({
    comment: "Grammatical gender of this adjectival form",
    enum: formGenderValues,
    type: "enum",
  })
  gender!: FormGender;

  @Column({
    comment: "Grammatical number (singular or plural)",
    enum: formNumberValues,
    type: "enum",
  })
  number!: FormNumber;
}

/** An adverb form at a specific degree (positive, comparative, superlative). */
@ChildEntity("adverb")
export class AdverbForm extends Form {
  @Column({
    comment: "Degree of comparison (positive, comparative, superlative)",
    enum: formDegreeValues,
    type: "enum",
  })
  degree!: FormDegree;
}

/** A finite verb form (indicative, subjunctive, or imperative). */
@ChildEntity("finite-verb")
export class FiniteVerbForm extends Form {
  @Column({
    comment: "Grammatical mood (indicative, subjunctive, imperative)",
    enum: formMoodValues,
    type: "enum",
  })
  mood!: FormMood;

  @Column({
    comment: "Grammatical number (singular or plural)",
    enum: formNumberValues,
    type: "enum",
  })
  number!: FormNumber;

  @Column({
    comment: "Grammatical person (first, second, third)",
    enum: formPersonValues,
    type: "enum",
  })
  person!: FormPerson;

  @Column({
    comment: "Grammatical tense",
    enum: formTenseValues,
    type: "enum",
  })
  tense!: FormTense;

  @Column({
    comment: "Grammatical voice (active or passive)",
    enum: formVoiceValues,
    type: "enum",
  })
  voice!: FormVoice;
}

/** A verbal noun gerund form (genitive, dative, accusative, or ablative case). */
@ChildEntity("gerund")
export class GerundForm extends Form {
  @Column({
    comment:
      "Grammatical case of the gerund (genitive, dative, accusative, ablative)",
    enum: formGerundCaseValues,
    name: "form_case",
    type: "enum",
  })
  case!: FormGerundCase;
}

/** A non-finite infinitive form (voice + tense). */
@ChildEntity("infinitive")
export class InfinitiveForm extends Form {
  @Column({
    comment: "Tense of the infinitive (present, perfect, future)",
    enum: formNonFiniteTenseValues,
    type: "enum",
  })
  tense!: FormNonFiniteTense;

  @Column({
    comment: "Grammatical voice (active or passive)",
    enum: formVoiceValues,
    type: "enum",
  })
  voice!: FormVoice;
}

/** A declined form for a noun, pronoun, or determiner (case + number). */
@ChildEntity("nominal")
export class NominalForm extends Form {
  @Column({
    comment: "Grammatical case of this form",
    enum: formCaseValues,
    name: "form_case",
    type: "enum",
  })
  case!: FormCase;

  @Column({
    comment: "Grammatical number (singular or plural)",
    enum: formNumberValues,
    type: "enum",
  })
  number!: FormNumber;
}

/** A non-finite participial form (voice + tense). */
@ChildEntity("participle")
export class ParticipleForm extends Form {
  @Column({
    comment: "Tense of the participle (present, perfect, future)",
    enum: formNonFiniteTenseValues,
    type: "enum",
  })
  tense!: FormNonFiniteTense;

  @Column({
    comment: "Grammatical voice (active or passive)",
    enum: formVoiceValues,
    type: "enum",
  })
  voice!: FormVoice;
}

/** A verbal noun supine form (accusative or ablative case). */
@ChildEntity("supine")
export class SupineForm extends Form {
  @Column({
    comment: "Grammatical case of the supine (accusative or ablative)",
    enum: formSupineCaseValues,
    name: "form_case",
    type: "enum",
  })
  case!: FormSupineCase;
}
