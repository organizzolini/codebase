import { Check, Column, Entity, Index } from "typeorm";

import { CatalogEntity } from "../facets/facets.entities";

// 🧬 Entities

/**
 * One row of the `measures` table: a thing measured about a group of events, in the catalog only.
 *
 * Reference data the migration seeds. A measure with an `aggregate` is stored in `calendar_event_facts`, which the refresh computes in SQL from `expression` and `predicate` over `calendar_events` aliased `e`.
 */
@Check("measures_aggregate", `"aggregate" in ('max', 'min', 'sum')`)
@Check("measures_unit", `"unit" in ('count', 'duration', 'instant', 'none')`)
@Entity()
@Index("measures_natural_key", ["slug"], { unique: true })
export class Measure extends CatalogEntity {
  /** `sum`, `min` or `max` of `expression` per filter; none when not stored. */
  @Column("text", { nullable: true })
  aggregate?: null | string;

  /** SQL over `calendar_events` as `e` giving the value each event adds. */
  @Column("text", { nullable: true })
  expression?: null | string;

  /** SQL over `e` an event must meet to count; none counts all. */
  @Column("text", { nullable: true })
  predicate?: null | string;

  /** `count`, `duration` (seconds), `instant` (epoch milliseconds) or `none`. */
  @Column("text")
  unit!: string;
}
