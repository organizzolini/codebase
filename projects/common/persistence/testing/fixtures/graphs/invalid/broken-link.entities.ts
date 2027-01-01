import { Column, Entity, PrimaryColumn } from "typeorm";

import {
  DirectedAcyclicGraph,
  GraphSource,
  GraphTarget,
} from "../../../../src/modules/render/modules/render-entities/render-entities.utilities";

// 🧬 Entities

/** A directed acyclic graph whose source is a property no column backs, which the read rejects. */
@DirectedAcyclicGraph()
@Entity({ name: "broken_links" })
export class BrokenLink {
  @PrimaryColumn({ type: "integer" })
  id!: number;

  @GraphSource()
  origin!: string;

  @Column({ type: "text" })
  @GraphTarget()
  target!: string;
}
