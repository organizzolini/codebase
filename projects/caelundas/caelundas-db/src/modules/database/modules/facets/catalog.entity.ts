import { Column } from "typeorm";

import { FacetEntity } from "./facet.entity";

/**
 * A seeded facet that always has an icon and a note: dimensions, groups, measures and metrics. Tags may lack either.
 */
export abstract class CatalogEntity extends FacetEntity {
  /** Its lucide icon slug. */
  @Column("text")
  icon!: string;

  /** What it means, in a sentence. */
  @Column("text")
  note!: string;
}
