import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import type { Lexeme } from "./lexeme.entities";

// 🧬 Entities

/**
 * A single English translation linked to a lexeme.
 *
 * Keyed on (lexeme, text): a lexeme holds a text once. Migration `1796600000000` deletes repeats, keeping the oldest, so for this table alone the "delete nothing" guarantee of the other natural-key migrations does not hold.
 */
@Entity({
  comment: "An English translation of a Latin dictionary entry",
  name: "translations",
})
@Index("translations_natural_key", ["lexeme", "data"], { unique: true })
export class Translation extends PostgresqlDeletableEntity {
  constructor(data: string, lexeme?: Lexeme) {
    super();
    this.data = data;
    if (lexeme) this.lexeme = lexeme;
  }

  @Column("text", { comment: "English translation text" })
  @Index()
  data!: string;

  @Index()
  @JoinColumn()
  @ManyToOne("Lexeme", "translations", {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
    orphanedRowAction: "delete",
  })
  lexeme!: Lexeme;

  @Column({
    asExpression: "to_tsvector('english', data)",
    generatedType: "STORED",
    nullable: true,
    select: false,
    type: "tsvector",
  })
  @Index({ type: "gin" })
  translationFullTextSearch!: string;
}
