import { Check, Column, Entity, Index } from "typeorm";

import { CatalogEntity } from "../facets/facets.entities";

/**
 * One row of the `measures` table: a thing measured about a group of events, in the catalog only.
 *
 * Reference data the migration seeds. How a measure is computed from `calendar_event_facts` lives in the API's registry, keyed by `slug`.
 */
@Check("measures_unit", `"unit" in ('count', 'duration', 'instant', 'none')`)
@Entity()
@Index("measures_slug", ["slug"], { unique: true })
export class Measure extends CatalogEntity {
  /** `count`, `duration` (seconds), `instant` (epoch milliseconds) or `none`. */
  @Column("text")
  unit!: string;
}
