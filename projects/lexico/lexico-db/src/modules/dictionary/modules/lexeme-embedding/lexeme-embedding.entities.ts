import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { EMBEDDING_CHECK } from "../../dictionary.constants";

import type { Lexeme } from "../lexeme/lexeme.entities";

// 🧬 Entities

/**
 * The meaning vector of one lemma, derived from its text, so never soft-deleted; the analytical copy leaves out soft-deleted lemmas.
 */
@Check("lexeme_embeddings_embedding_dimensions", EMBEDDING_CHECK)
@Entity({
  comment: "The meaning vector of a dictionary entry",
  name: "lexeme_embeddings",
})
@Unique("lexeme_embeddings_natural_key", ["lexeme"])
export class LexemeEmbedding extends PostgresqlUpdatableEntity {
  @Column("real", { array: true, comment: "Meaning vector of the lemma" })
  embedding!: number[];

  @JoinColumn()
  @ManyToOne("Lexeme", {
    nullable: false,
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  lexeme!: Lexeme;

  /** Vectors of different models cannot be compared. */
  @Column("text", { comment: "Embedding model that made the vector" })
  model!: string;

  @Column("text", { comment: "Hash of the text the vector was made from" })
  textHash!: string;
}
