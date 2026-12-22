import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from "typeorm";

import {
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "./skyfield.constants";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `constellations` table: one of the 88 IAU constellations,
 * keyed by its three-letter designation.
 *
 * It owns the segments of its figure, the `constellation_edges` rows keyed by
 * its designation (`constellation_id`) and the pair of stars, which a save of
 * the constellation writes through `edges`.
 */
@Entity()
export class Constellation {
  /** The IAU designation, such as `UMa`. */
  @PrimaryColumn("text")
  designation!: string;

  /** The segments of its figure, each joining two stars. */
  @OneToMany("ConstellationEdge", "constellation", { cascade: ["insert"] })
  edges?: Relation<ConstellationEdge>[];

  /** Whether the ecliptic crosses it as one of the twelve zodiac signs. */
  @Column("boolean")
  isZodiac!: boolean;

  /** The Latin name, such as `Ursa Major`, which titles its figure's diagram. */
  @Column("text")
  @GraphLabel()
  name!: string;
}

/**
 * One row of the `constellation_boundaries` table: one segment of the shared
 * border between two constellations, as J2000 right ascension and declination.
 *
 * A pair with several disjoint borders, such as `Cen,Mus`, has one row per
 * border, told apart by `sequence`.
 */
@Entity()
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

/**
 * One row of the `constellation_edges` table: one segment of a constellation's
 * figure, between two stars by Hipparcos number.
 *
 * A hand-written `@Graph` edge: the constellation owns its segments, so the
 * edge carries its own `constellation_id`, which titles the figure's diagram.
 */
@Entity()
@Graph({ directed: false })
@Index("constellation_edges_source_node", ["sourceNode"])
@Index("constellation_edges_target_node", ["targetNode"])
export class ConstellationEdge {
  /** The constellation. */
  @JoinColumn({ name: "constellation_id" })
  @ManyToOne("Constellation", "edges", { onDelete: "CASCADE" })
  constellation?: Relation<Constellation>;

  /** The designation of the constellation whose figure the segment is in. */
  @GraphLabel()
  @PrimaryColumn("text")
  constellationId!: string;

  /** The star the segment starts at. */
  @JoinColumn({ name: "source_node" })
  @ManyToOne("Star", "outgoingEdges", { onDelete: "CASCADE" })
  source?: Relation<Star>;

  /** The Hipparcos number of the star the segment starts at. */
  @GraphSource()
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  sourceNode!: number;

  /** The star the segment ends at. */
  @JoinColumn({ name: "target_node" })
  @ManyToOne("Star", "incomingEdges", { onDelete: "CASCADE" })
  target?: Relation<Star>;

  /** The Hipparcos number of the star the segment ends at. */
  @GraphTarget()
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  targetNode!: number;
}

/**
 * One row of the `stars` table: a star of the HYG catalog the night sky draws,
 * keyed by its Hipparcos number, at J2000.
 *
 * Its color index, magnitude and coordinates are Postgres `real`s, 4-byte floats.
 */
@Entity()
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
