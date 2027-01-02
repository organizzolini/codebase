import { ChildEntity, Column } from "typeorm";

import {
  formMoodValues,
  formNumberValues,
  formPersonValues,
  formTenseValues,
  formVoiceValues,
} from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type {
  FormMood,
  FormNumber,
  FormPerson,
  FormTense,
  FormVoice,
} from "../../../../dictionary.types";

// 🧬 Entities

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
