import { Column } from "typeorm";

import { GraphLabel, PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/**
 * The shape every catalog table shares, so the interface lists, sorts and describes them alike: tags, measures and metrics.
 *
 * Each is addressed by its `slug`, labelled by its `name` and ordered by its `rank`.
 */
export abstract class CatalogEntity extends PostgresqlUpdatableEntity {
  /** What it is called. */
  @Column("text")
  @GraphLabel()
  name!: string;

  /** What it means, in a sentence. */
  @Column("text")
  note!: string;

  /** Its place among its siblings, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name, such as `abundant`. */
  @Column("text")
  slug!: string;
}
