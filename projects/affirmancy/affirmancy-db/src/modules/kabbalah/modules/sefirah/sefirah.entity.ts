import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";

import { SubjectDetail } from "../../../subject/modules/subject-detail/subject-detail.entity";

import type { Color } from "../../../element/modules/color/color.entity";
import type { KabbalahWorld } from "../../../element/modules/kabbalah-world/kabbalah-world.entity";
import type { Chakra } from "../chakra/chakra.entity";
import type { Relation } from "typeorm";

/** The ten Sefirot of the Tree of Life, each with a world, a color and a chakra. */
@Entity({ comment: "The typed row of a Sefirah subject", name: "sefirahs" })
export class Sefirah extends SubjectDetail {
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
