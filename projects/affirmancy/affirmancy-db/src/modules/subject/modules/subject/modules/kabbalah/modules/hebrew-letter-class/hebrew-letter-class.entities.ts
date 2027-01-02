import { Check, Column, Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

import type { GovernedKind } from "../../kabbalah.types";

// 🧬 Entities

/**
 * The class of a Hebrew letter: Mother, Double or Simple. The class says what
 * its letters govern, and a letter repeats that in its own `governs` column so
 * a composite foreign key can keep the two in step.
 */
@Check(
  "hebrew_letter_class_governs_kind",
  `"governs" IN ('element', 'planet', 'sign')`,
)
@Entity({
  comment: "A class of Hebrew letter and what its letters govern",
  name: "hebrew_letter_classes",
})
@Unique("hebrew_letter_classes_natural_key", ["slug"])
@Unique("hebrew_letter_class_id_governs", ["id", "governs"])
export class HebrewLetterClass extends LookupBase {
  @Column("varchar", {
    comment: "What the class's letters govern: an element, a planet or a sign",
    length: 16,
  })
  governs!: GovernedKind;
}
