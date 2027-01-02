import { Check, Column, Entity, Index } from "typeorm";

import { CatalogEntity } from "../catalog-entity/catalog-entity.entities";

// 🧬 Entities

/**
 * One row of the `measures` table: a total over a set of numbers.
 *
 * Seeded. A measure with an `aggregate` totals `expression`, a column of `numbers`, over the filtered numbers; the count has none.
 */
@Check("measures_aggregate", `"aggregate" in ('max', 'sum')`)
@Check("measures_unit", `"unit" in ('count', 'none')`)
@Entity()
@Index("measures_natural_key", ["slug"], { unique: true })
export class Measure extends CatalogEntity {
  /** `sum` or `max` of `expression` over the set; none for the count. */
  @Column("text", { nullable: true })
  aggregate?: null | string;

  /** The `numbers` column it totals; none for the count. */
  @Column("text", { nullable: true })
  expression?: null | string;

  /** Its lucide icon slug. */
  @Column("text")
  icon!: string;

  /** `count` or `none`. */
  @Column("text")
  unit!: string;
}
