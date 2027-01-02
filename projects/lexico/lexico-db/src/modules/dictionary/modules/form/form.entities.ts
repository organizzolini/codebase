import {
  Entity,
  Index,
  ManyToOne,
  OneToMany,
  TableInheritance,
  Unique,
} from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import type { Lexeme } from "../lexeme/lexeme.entities";
import type { WordForm } from "../word/word-form.entities";

// 🧬 Entities

/**
 * Base single-table-inheritance entity for all lexical forms.
 *
 * Keyed on its id, deliberately: every single-table-inheritance subclass shares this table and its key, and no content key fits them all, so a merge duplicates forms across databases.
 */
@Entity({
  comment:
    "Abstract base table for normalized inflected forms using single-table inheritance",
  name: "forms",
})
@TableInheritance({ column: { name: "type", type: "text" } })
@Unique("forms_natural_key", ["id"])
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
