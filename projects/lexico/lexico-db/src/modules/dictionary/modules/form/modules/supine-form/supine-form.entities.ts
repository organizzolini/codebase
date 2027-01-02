import { ChildEntity, Column } from "typeorm";

import { formSupineCaseValues } from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type { FormSupineCase } from "../../../../dictionary.types";

// 🧬 Entities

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
