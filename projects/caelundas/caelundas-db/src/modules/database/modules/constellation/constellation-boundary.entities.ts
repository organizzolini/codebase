import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from "typeorm";

import type { Constellation } from "./constellation.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `constellation_boundaries` table: one segment of the shared
 * border between two constellations, as J2000 right ascension and declination.
 *
 * A pair with several disjoint borders, such as `Cen,Mus`, has one row per
 * border, told apart by `sequence`.
 */
@Entity({
  comment: "A segment of the border between two constellations",
  name: "constellation_boundaries",
})
@Index("constellation_boundaries_first_constellation_id", [
  "firstConstellationId",
])
@Index("constellation_boundaries_second_constellation_id", [
  "secondConstellationId",
])
export class ConstellationBoundary {
  /** The constellation on the first side of the border. */
  @JoinColumn({ name: "first_constellation_id" })
  @ManyToOne("Constellation", { onDelete: "CASCADE" })
  firstConstellation?: Relation<Constellation>;

  /** The designation of the constellation on the first side. */
  @PrimaryColumn("text")
  firstConstellationId!: string;

  /** The ordered `[rightAscensionHours, declinationDegrees]` vertices, J2000. */
  @Column("jsonb")
  points!: [number, number][];

  /** The constellation on the second side of the border. */
  @JoinColumn({ name: "second_constellation_id" })
  @ManyToOne("Constellation", { onDelete: "CASCADE" })
  secondConstellation?: Relation<Constellation>;

  /** The designation of the constellation on the second side. */
  @PrimaryColumn("text")
  secondConstellationId!: string;

  /** The 0-based position of the border among the pair's disjoint borders. */
  @PrimaryColumn("smallint")
  sequence!: number;
}
