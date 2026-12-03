import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";

import { GraphLabel } from "@codebase/persistence";

import type { SkyfieldConstellationEdge } from "./skyfield-constellation-edge.entity";
import type { Relation } from "typeorm";

/**
 * One row of the `skyfield_constellations` table: one of the 88 IAU constellations,
 * keyed by its three-letter designation.
 *
 * It owns the segments of its figure, the `skyfield_constellation_edges` rows keyed by
 * its designation (`constellation_id`) and the pair of stars, which a save of
 * the constellation writes through `edges`.
 */
@Entity()
export class SkyfieldConstellation {
  /** The IAU designation, such as `UMa`. */
  @PrimaryColumn("text")
  designation!: string;

  /** The segments of its figure, each joining two stars. */
  @OneToMany("SkyfieldConstellationEdge", "constellation", {
    cascade: ["insert"],
  })
  edges?: Relation<SkyfieldConstellationEdge>[];

  /** Whether the ecliptic crosses it as one of the twelve zodiac signs. */
  @Column("boolean")
  isZodiac!: boolean;

  /** The Latin name, such as `Ursa Major`, which titles its figure's diagram. */
  @Column("text")
  @GraphLabel()
  name!: string;
}
