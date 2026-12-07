import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import type { Lexeme } from "./lexeme.entities";

/**
 * A single English translation linked to a lexeme.
 *
 * Its natural key is its id, so a merge matches no translation by content and duplicates them until the data is fixed: a lexeme and its text would identify one, but the ingested data repeats a lexeme's translation text. Clean the duplicates, then make the key (lexeme, data).
 */
@Entity({
  comment: "An English translation of a Latin dictionary entry",
  name: "translations",
})
@Index("translations_natural_key", ["id"], { unique: true })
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
