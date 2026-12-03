import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import {
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { createBigintTransformer } from "../../database.utilities";

import type { SkyfieldConstellation } from "./skyfield-constellation.entity";
import type { SkyfieldStar } from "./skyfield-star.entity";
import type { Relation } from "typeorm";

/**
 * One row of the `skyfield_constellation_edges` table: one segment of a constellation's
 * figure, between two stars by Hipparcos number.
 *
 * A hand-written `@Graph` edge: the constellation owns its segments, so the
 * edge carries its own `constellation_id`, which titles the figure's diagram.
 */
@Entity()
@Graph({ directed: false })
@Index("skyfield_constellation_edges_source_node", ["sourceNode"])
@Index("skyfield_constellation_edges_target_node", ["targetNode"])
export class SkyfieldConstellationEdge {
  /** The constellation. */
  @JoinColumn({ name: "constellation_id" })
  @ManyToOne("SkyfieldConstellation", "edges", { onDelete: "CASCADE" })
  constellation?: Relation<SkyfieldConstellation>;

  /** The designation of the constellation whose figure the segment is in. */
  @GraphLabel()
  @PrimaryColumn("text")
  constellationId!: string;

  /** The star the segment starts at. */
  @JoinColumn({ name: "source_node" })
  @ManyToOne("SkyfieldStar", "outgoingEdges", { onDelete: "CASCADE" })
  source?: Relation<SkyfieldStar>;

  /** The Hipparcos number of the star the segment starts at. */
  @GraphSource()
  @PrimaryColumn({ transformer: createBigintTransformer(), type: "bigint" })
  sourceNode!: number;

  /** The star the segment ends at. */
  @JoinColumn({ name: "target_node" })
  @ManyToOne("SkyfieldStar", "incomingEdges", { onDelete: "CASCADE" })
  target?: Relation<SkyfieldStar>;

  /** The Hipparcos number of the star the segment ends at. */
  @GraphTarget()
  @PrimaryColumn({ transformer: createBigintTransformer(), type: "bigint" })
  targetNode!: number;
}
