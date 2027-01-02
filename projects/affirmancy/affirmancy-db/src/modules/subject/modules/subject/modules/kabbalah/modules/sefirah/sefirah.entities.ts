import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { Subject } from "../../../../subject.entities";

import type { Chakra } from "../../../body/modules/chakra/chakra.entities";
import type { Color } from "../../../element/modules/color/color.entities";
import type { KabbalahWorld } from "../kabbalah-world/kabbalah-world.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The ten Sefirot of the Tree of Life, each with a world, a color and a chakra. */
@Entity({ comment: "A Sefirah subject", name: "sefirahs" })
@Unique("sefirahs_natural_key", ["slug"])
export class Sefirah extends Subject {
  static readonly subjectType = "sefirah";

  @JoinColumn({ name: "chakra_id" })
  @ManyToOne("Chakra", { nullable: false, onDelete: "RESTRICT" })
  chakra!: Relation<Chakra>;

  @JoinColumn({ name: "color_id" })
  @ManyToOne("Color", { nullable: false, onDelete: "RESTRICT" })
  color!: Relation<Color>;

  @Column("varchar", {
    comment: "The Sefirah's name in Hebrew letters",
    length: 16,
  })
  hebrewName!: string;

  @Column("varchar", {
    comment: "The Sefirah's Latin name (e.g. 'Corona')",
    length: 32,
  })
  latinName!: string;

  @JoinColumn({ name: "world_id" })
  @ManyToOne("KabbalahWorld", { nullable: false, onDelete: "RESTRICT" })
  world!: Relation<KabbalahWorld>;
}
