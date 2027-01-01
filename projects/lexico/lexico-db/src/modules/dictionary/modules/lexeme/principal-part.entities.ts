import { Column, Entity, Index, ManyToOne } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import type { Lexeme } from "./lexeme.entities";

// 🧬 Entities

/**
 * A named principal part associated with a lexeme. Its natural key is its lexeme and name.
 */
@Entity({
  comment:
    "A named principal part (e.g. first, infinitive) of a Latin dictionary entry",
  name: "principal_parts",
})
@Index("principal_parts_natural_key", ["lexeme", "name"], { unique: true })
export class PrincipalPart extends PostgresqlDeletableEntity {
  @Index()
  @ManyToOne("Lexeme", "principalParts", {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
    orphanedRowAction: "delete",
  })
  lexeme!: Lexeme;

  @Column("text", {
    comment: "Label for the principal part (e.g. first, infinitive)",
  })
  name!: string;

  @Column("jsonb", {
    comment: "One or more textual forms for this principal part",
  })
  text!: string[];
}
