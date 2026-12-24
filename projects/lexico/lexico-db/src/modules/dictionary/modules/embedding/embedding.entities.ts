import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { EMBEDDING_DIMENSIONS } from "./embedding.constants";

import type { Lexeme } from "../lexeme/lexeme.entities";

// 🔐 Private Constants

/** Holds a vector to its dimensions; `array_position` also refuses nesting. */
const EMBEDDING_CHECK = `cardinality(embedding) = ${EMBEDDING_DIMENSIONS} AND array_position(embedding, NULL) IS NULL`;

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

/**
 * The cached meaning vector of a searched query, so no query is embedded twice by one model.
 */
@Check("query_embeddings_embedding_dimensions", EMBEDDING_CHECK)
@Entity({
  comment: "The meaning vector of a searched query",
  name: "query_embeddings",
})
@Unique("query_embeddings_natural_key", ["words", "model"])
export class QueryEmbedding extends PostgresqlUpdatableEntity {
  @Column("real", { array: true, comment: "Meaning vector of the query" })
  embedding!: number[];

  @Column("text", { comment: "Embedding model that made the vector" })
  model!: string;

  @Column("text", { comment: "Normalized words of the query" })
  words!: string;
}
