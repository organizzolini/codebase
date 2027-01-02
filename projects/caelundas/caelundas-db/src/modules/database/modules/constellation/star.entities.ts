import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";

import { GraphLabel } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "./constellation.constants";

import type { ConstellationEdge } from "./constellation-edge.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `stars` table: a star of the HYG catalog the night sky draws,
 * keyed by its Hipparcos number, at J2000.
 *
 * Its color index, magnitude and coordinates are Postgres `real`s, 4-byte floats.
 */
@Entity({
  comment: "A star of the HYG catalog",
  name: "stars",
})
export class Star {
  /** The B−V color index (blue minus visual magnitude): −0.3 hot, +2 red. */
  @Column("real")
  colorIndex!: number;

  /** The declination in degrees. */
  @Column("real")
  declinationDegrees!: number;

  /** The Hipparcos catalog number, which constellation edges refer to. */
  @GraphLabel()
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  hipparcosNumber!: number;

  /** The edges of constellation figures that end at the star. */
  @OneToMany("ConstellationEdge", "target")
  incomingEdges?: Relation<ConstellationEdge>[];

  /** The apparent visual magnitude. */
  @Column("real")
  magnitude!: number;

  /** The proper name, such as `Alcyone`; null for a star without one. */
  @Column("text", { nullable: true })
  name!: null | string;

  /** The edges of constellation figures that start at the star. */
  @OneToMany("ConstellationEdge", "source")
  outgoingEdges?: Relation<ConstellationEdge>[];

  /** The right ascension in hours. */
  @Column("real")
  rightAscensionHours!: number;
}
