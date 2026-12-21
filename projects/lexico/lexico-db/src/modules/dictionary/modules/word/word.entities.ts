import { Column, Entity, OneToMany, Unique } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { WordForm } from "./word-form.entities";
import { WordLexeme } from "./word-lexeme.entities";

// 🧬 Entities

/**
 * A distinct written Latin word linked to forms and lexemes. Its natural key is the word as written.
 */
@Entity({
  comment: "A Latin word string that maps to one or more dictionary entries",
  name: "words",
})
@Unique("words_natural_key", ["data"])
export class Word extends PostgresqlDeletableEntity {
  @Column({
    comment: "The Latin word as written",
  })
  data!: string;

  /** Junction rows linking this word to its morphological forms. */
  @OneToMany(() => WordForm, (wf) => wf.word)
  wordForms!: WordForm[];

  /** Junction rows linking this word to every lexeme it can represent. */
  @OneToMany(() => WordLexeme, (wl) => wl.word)
  wordLexemes!: WordLexeme[];
}
