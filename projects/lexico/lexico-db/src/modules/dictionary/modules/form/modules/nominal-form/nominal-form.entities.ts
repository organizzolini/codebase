import { ChildEntity, Column } from "typeorm";

import {
  formCaseValues,
  formNumberValues,
} from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type { FormCase, FormNumber } from "../../../../dictionary.types";

// 🧬 Entities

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
