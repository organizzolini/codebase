import { ChildEntity, Column } from "typeorm";

import {
  formNonFiniteTenseValues,
  formVoiceValues,
} from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type {
  FormNonFiniteTense,
  FormVoice,
} from "../../../../dictionary.types";

// 🧬 Entities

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
