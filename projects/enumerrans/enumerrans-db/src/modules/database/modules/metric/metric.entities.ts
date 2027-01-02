import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
} from "typeorm";

import { CatalogEntity } from "../catalog-entity/catalog-entity.entities";

import type { MetricExpression } from "./metric-expression.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of the `metrics` table: a number the interface shows for a set of numbers, and the root of its expression tree.
 *
 * Seeded reference data. `expression_id` names the root node in `metric_expressions`, null only while the seed is written.
 */
@Check("metrics_unit", `"unit" in ('count', 'none')`)
@Entity({
  comment: "One number shown for a set of numbers",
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

  /** Its lucide icon slug. */
  @Column("text")
  icon!: string;

  /** `count` or `none`. */
  @Column("text")
  unit!: string;
}
