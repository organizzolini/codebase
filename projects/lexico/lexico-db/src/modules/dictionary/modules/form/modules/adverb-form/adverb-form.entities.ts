import { ChildEntity, Column } from "typeorm";

import { formDegreeValues } from "../../../../dictionary.constants";
import { Form } from "../../form.entities";

import type { FormDegree } from "../../../../dictionary.types";

// 🧬 Entities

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
