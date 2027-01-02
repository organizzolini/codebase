import { Check, Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { EMBEDDING_CHECK } from "../../dictionary.constants";

// 🧬 Entities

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
