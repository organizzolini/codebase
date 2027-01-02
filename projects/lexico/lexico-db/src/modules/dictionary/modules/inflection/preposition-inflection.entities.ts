import { ChildEntity, Column } from "typeorm";

import { prepositionCases } from "../../dictionary.constants";

import { Inflection } from "./inflection.entities";

import type { PrepositionCase } from "../../dictionary.types";

// 🧬 Entities

/**
 * Inflection metadata for preposition lexemes.
 */
@ChildEntity("preposition")
export class PrepositionInflection extends Inflection {
  @Column({
    comment:
      "Grammatical case governed by the preposition (accusative or ablative)",
    default: "",
    enum: prepositionCases,
    type: "enum",
  })
  case!: PrepositionCase;

  @Column("text", {
    comment: "Additional inflection notes",
    nullable: true,
  })
  other?: string;
}
