import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

import type { Virtue } from "../virtue/virtue.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The sin subjects, each paired with the one virtue that opposes it. */
@Entity({ comment: "A sin subject", name: "sins" })
@Unique("sins_natural_key", ["slug"])
@Unique("sin_virtue", ["virtue"])
export class Sin extends Subject {
  static readonly subjectType = "sin";

  @Column("varchar", {
    comment: "The Latin name of the sin (e.g. 'Superbia')",
    length: 64,
  })
  latinName!: string;

  @JoinColumn({ name: "virtue_id" })
  @ManyToOne("Virtue", { nullable: false, onDelete: "RESTRICT" })
  virtue!: Relation<Virtue>;
}
