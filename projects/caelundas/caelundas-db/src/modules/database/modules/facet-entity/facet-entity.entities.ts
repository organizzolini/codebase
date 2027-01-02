import { Column } from "typeorm";

import { GraphLabel, PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/**
 * The shape every facet shares, so the interface groups, sorts, filters and selects them alike: attributes, measures and metrics.
 *
 * Each is addressed by its `slug`, labelled by its `name` and ordered by its `rank`.
 */
export abstract class FacetEntity extends PostgresqlUpdatableEntity {
  /** What it is called. */
  @Column("text")
  @GraphLabel()
  name!: string;

  /** Its place among its siblings, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name, such as `aspect`. */
  @Column("text")
  slug!: string;
}
