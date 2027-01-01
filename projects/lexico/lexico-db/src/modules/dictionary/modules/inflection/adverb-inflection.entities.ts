import { ChildEntity, Column } from "typeorm";

import { adverbDegrees, adverbTypes } from "../../dictionary.constants";

import { Inflection } from "./inflection.entities";

import type { AdverbDegree, AdverbType } from "../../dictionary.types";

// 🧬 Entities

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
