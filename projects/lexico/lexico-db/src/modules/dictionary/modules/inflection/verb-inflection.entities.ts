import { ChildEntity, Column } from "typeorm";

import { verbConjugationValues } from "../../dictionary.constants";

import { Inflection } from "./inflection.entities";

import type { VerbConjugation } from "../../dictionary.types";

// 🧬 Entities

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
