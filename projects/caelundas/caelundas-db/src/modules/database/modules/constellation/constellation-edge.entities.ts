import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import {
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
} from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "./constellation.constants";

import type { Constellation } from "./constellation.entities";
import type { Star } from "./star.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `constellation_edges` table: one segment of a constellation's
 * figure, between two stars by Hipparcos number.
 *
 * A hand-written `@Graph` edge: the constellation owns its segments, so the
 * edge carries its own `constellation_id`, which titles the figure's diagram.
 */
@Entity({
  comment: "A line between two stars in the figure of a constellation",
  name: "constellation_edges",
})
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
