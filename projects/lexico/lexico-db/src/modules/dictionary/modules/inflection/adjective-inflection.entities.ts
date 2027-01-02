import { ChildEntity, Column } from "typeorm";

import {
  adjectiveDegreeValues,
  inflectionDeclensionValues,
} from "../../dictionary.constants";

import { Inflection } from "./inflection.entities";

import type {
  AdjectiveDeclension,
  AdjectiveDegree,
} from "../../dictionary.types";

// 🧬 Entities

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
