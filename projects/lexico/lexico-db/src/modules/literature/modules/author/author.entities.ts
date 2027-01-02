import { Column, Entity, OneToMany, Unique } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/database.constants";
import { authorEras } from "../../literature.constants";

import type { AuthorEra } from "../../literature.types";
import type { Text } from "../text/text.entities";

// 🧬 Entities

/**
 * Represents an author of Latin literature. Its natural key is the unique slug.
 */
@Entity({
  comment: "An author of Latin literature",
  name: "authors",
})
@Unique("authors_natural_key", ["slug"])
export class Author extends PostgresqlDeletableEntity {
  @Column("bigint", {
    comment: "The year the author died, or their floruit end, negative for BCE",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  endYear?: null | number;

  @Column({
    comment:
      "The period the author belongs to, derived from startYear and endYear",
    enum: authorEras,
    nullable: true,
    type: "enum",
  })
  era?: AuthorEra | null;

  @Column("varchar", {
    comment: "The author's full name, where the source gives one",
    length: 128,
    nullable: true,
  })
  fullName?: null | string;

  @Column("jsonb", { comment: "Unstructured metadata", nullable: true })
  metadata?: null | Record<string, unknown>;

  @Column("varchar", { comment: "The display name of the author", length: 64 })
  name!: string;

  @Column("varchar", {
    comment: "Unique slug identifier (e.g. 'caesar')",
    length: 64,
  })
  slug!: string;

  @Column("bigint", {
    comment: "The year the author was born, or their floruit, negative for BCE",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  startYear?: null | number;

  @OneToMany("Text", "author", { cascade: true })
  texts!: Text[];
}
