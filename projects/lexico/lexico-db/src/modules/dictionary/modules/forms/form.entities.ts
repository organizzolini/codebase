import { Entity, Index, ManyToOne, OneToMany, TableInheritance } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import type { Lexeme } from "../lexemes/lexeme.entities";
import type { WordForm } from "../words/word-form.entities";

/**
 * Base single-table-inheritance entity for all lexical forms.
 *
 * Its natural key is its id: its lexeme, type and grammatical columns would identify it, but TypeORM gives every subclass the index declared here, and a subclass lacks the others' columns.
 */
@Entity({
  comment:
    "Abstract base table for normalized inflected forms using single-table inheritance",
  name: "forms",
})
@Index("forms_natural_key", ["id"], { unique: true })
@TableInheritance({ column: { name: "type", type: "text" } })
export class Form extends PostgresqlDeletableEntity {
  @Index()
  @ManyToOne("Lexeme", "forms", {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  lexeme!: Lexeme;

  // Inverse side of WordForm.form
  @OneToMany("WordForm", "form")
  wordForms!: WordForm[];
}
