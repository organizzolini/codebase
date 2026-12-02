import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

import type { RuneAett } from "../rune-aett/rune-aett.entity";
import type { Relation } from "typeorm";

/** The Elder Futhark rune subjects; the glyph is the subject's `symbol`. */
@Entity({ comment: "The typed row of a rune subject", name: "runes" })
export class Rune extends SubjectDetail {
  @JoinColumn({ name: "aett_id" })
  @ManyToOne("RuneAett", { nullable: false, onDelete: "RESTRICT" })
  aett!: Relation<RuneAett>;

  @Column("varchar", {
    comment: "The Latin transliteration of the rune (e.g. 'Th')",
    length: 8,
  })
  letter!: string;
}
