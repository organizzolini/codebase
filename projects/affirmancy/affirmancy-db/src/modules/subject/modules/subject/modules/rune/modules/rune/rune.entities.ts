import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

import type { RuneAett } from "../rune-aett/rune-aett.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The Elder Futhark rune subjects; the glyph is the subject's `symbol`. */
@Entity({ comment: "A rune subject", name: "runes" })
@Unique("runes_natural_key", ["slug"])
export class Rune extends Subject {
  static readonly subjectType = "rune";

  @JoinColumn({ name: "aett_id" })
  @ManyToOne("RuneAett", { nullable: false, onDelete: "RESTRICT" })
  aett!: Relation<RuneAett>;

  @Column("varchar", {
    comment: "The Latin transliteration of the rune (e.g. 'Th')",
    length: 8,
  })
  letter!: string;
}
