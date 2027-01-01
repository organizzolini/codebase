import { Column, Entity, PrimaryColumn } from "typeorm";

import {
  DirectedAcyclicGraph,
  GraphSource,
  GraphTarget,
} from "../../../src/modules/render/modules/render-entities/render-entities.utilities";

// 🧬 Entities

/** A second directed acyclic graph, of numeric step ids with no label or weight, in a named schema. */
@DirectedAcyclicGraph()
@Entity({ name: "step_links", schema: "fixture" })
export class StepLink {
  @PrimaryColumn({ type: "integer" })
  id!: number;

  @Column({ type: "integer" })
  @GraphSource()
  source!: number;

  @Column({ type: "integer" })
  @GraphTarget()
  target!: number;
}
