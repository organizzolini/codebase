import { Entity, Index } from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphOutgoingEdges,
} from "@codebase/persistence";

import { CatalogEntity } from "./catalog.entity";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

/**
 * One row of `dimensions`: a way events are sliced, such as a name, a day, a month or a tag.
 *
 * Seeded. The time dimensions are a graph in `dimension_edges`, the coarser the parent: year over quarter, quarter over month, month and week over day. `name` and `tag` are flat, their values the event names and the rows of `tags`.
 */
@Entity()
@Graph({ directed: true, edge: "DimensionEdge", nodes: () => Dimension })
@Index("dimensions_slug", ["slug"], { unique: true })
export class Dimension extends CatalogEntity {
  /** The edges to the finer dimensions this one rolls up. */
  @GraphOutgoingEdges("DimensionEdge")
  childEdges?: Relation<GraphEdgeRow<Dimension>>[];

  /** The edges from the coarser dimensions this one rolls up into. */
  @GraphIncomingEdges("DimensionEdge")
  parentEdges?: Relation<GraphEdgeRow<Dimension>>[];
}
