import {
  Column,
  DeleteDateColumn,
  Entity,
  Index,
  PrimaryColumn,
} from "typeorm";

import {
  Graph,
  GraphLabel,
  GraphSource,
  GraphTarget,
  GraphWeight,
} from "../../../../src/modules/render/modules/render-entities/render-entities.utilities";

// 🧬 Entities

/** A hand-declared edge between shelves, which may form a cycle and may lead to one not stored. */
@Entity({ name: "shelf_routes" })
@Graph()
@Index(["source"])
@Index(["target"])
export class ShelfRoute {
  @DeleteDateColumn({ type: "timestamptz" })
  deletedAt!: Date | null;

  @PrimaryColumn({ type: "integer" })
  id!: number;

  @Column({ nullable: true, type: "text" })
  @GraphLabel()
  label!: null | string;

  @Column({ type: "integer" })
  @GraphSource()
  source!: number;

  @Column({ type: "integer" })
  @GraphTarget()
  target!: number;

  @Column({ nullable: true, type: "double precision" })
  @GraphWeight()
  weight!: null | number;
}
