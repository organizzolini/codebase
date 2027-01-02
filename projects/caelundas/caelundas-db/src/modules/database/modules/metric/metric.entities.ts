import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
} from "typeorm";

import { CatalogEntity } from "../facet-entity/catalog-entity.entities";

import type { MetricExpression } from "./metric-expression.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `metrics` table: a number the interface shows for a group of events, and the root of its expression tree.
 *
 * Seeded reference data. `expression_id` names the root node in `metric_expressions`, null only while the seed is written.
 */
@Check("metrics_unit", `"unit" in ('count', 'duration', 'instant', 'none')`)
@Entity({
  comment: "A seeded number shown for a group of events",
  name: "metrics",
})
@Index("metrics_expression_id", ["expressionId"], { unique: true })
@Unique("metrics_natural_key", ["slug"])
export class Metric extends CatalogEntity {
  @JoinColumn({ name: "expression_id" })
  @ManyToOne("MetricExpression", { nullable: true, onDelete: "SET NULL" })
  expression?: null | Relation<MetricExpression>;

  /** The root node of its expression tree, which no other metric shares. */
  @Column("uuid", { nullable: true })
  expressionId?: null | string;

  /** `count`, `duration` (seconds), `instant` (epoch milliseconds) or `none`. */
  @Column("text")
  unit!: string;
}
