import { ChildEntity, Column } from "typeorm";

import { formGerundCaseValues } from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type { FormGerundCase } from "../../../../dictionary.types";

// 🧬 Entities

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
