import { Check, Column, Entity, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

// 🧬 Entities

/**
 * The hexachord subjects: the three six-note scales of the Guidonian system,
 * each starting on C, F or G and sung ut re mi fa sol la.
 */
@Check("hexachord_starting_letter", `"starting_letter" IN ('C', 'F', 'G')`)
@Entity({ comment: "A hexachord subject", name: "hexachords" })
@Unique("hexachords_natural_key", ["slug"])
export class Hexachord extends Subject {
  static readonly subjectType = "hexachord";

  @Column("varchar", {
    comment: "The letter the hexachord starts on: C, F or G",
    length: 1,
    name: "starting_letter",
  })
  startingLetter!: string;

  @Column("varchar", {
    comment: "The traditional Latin name (naturale, molle or durum)",
    length: 16,
    name: "traditional_name",
  })
  traditionalName!: string;
}
