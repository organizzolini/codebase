import { Entity, Index, ManyToOne, Unique } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { Form } from "../form/form.entities";

import type { Word } from "./word.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * Junction linking a normalized Latin word string to a morphological form.
 *
 * Replaces an implicit TypeORM join table so the row carries audit columns and a stable UUID.
 *
 * Deleting a Form cascades to its WordForm rows.
 */
@Entity({
  comment:
    "Junction table linking a normalized Latin word string to the morphological forms it can surface as",
  name: "word_forms",
})
@Unique("word_forms_natural_key", ["word", "form"])
export class WordForm extends PostgresqlDeletableEntity {
  /** The morphological form side of the junction. Cascade-deletes with the Form. */
  @Index()
  @ManyToOne("Form", "wordForms", {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  form!: Relation<Form>;

  /** The word string side of the junction. */
  @Index()
  @ManyToOne("Word", "wordForms", {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  word!: Relation<Word>;
}
