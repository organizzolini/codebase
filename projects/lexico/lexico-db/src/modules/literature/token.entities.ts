import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "./literature.constants";

import type { Word } from "../dictionary/modules/words/word.entities";
import type { Author } from "./author.entities";
import type { Line } from "./line.entities";
import type { Text } from "./text.entities";
import type { Relation } from "typeorm";

/**
 * Represents a single token (word or punctuation) parsed from a line of text. Its natural key is its line and index.
 */
@Entity({
  comment:
    "A single parsed token (word or punctuation) from a line of literature",
  name: "tokens",
})
@Index("tokens_natural_key", ["line", "index"], { unique: true })
@Index(["text", "index"])
export class Token extends PostgresqlDeletableEntity {
  @Index()
  @ManyToOne("Author", { eager: false, onDelete: "CASCADE" })
  author!: Relation<Author>;

  @Column("varchar", { comment: "The raw string value of the token" })
  @Index()
  data!: string;

  @Column("bigint", {
    comment: "The 0-based index of this token within its parent line",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  index!: number;

  @Column("boolean", {
    comment:
      "True if the token represents punctuation or whitespace, false if it is a word",
  })
  isPunctuation!: boolean;

  @ManyToOne("Line", "tokens", { eager: false, onDelete: "CASCADE" })
  line!: Relation<Line>;

  @ManyToOne("Text", { eager: false, onDelete: "CASCADE" })
  text!: Relation<Text>;

  @Index()
  @JoinColumn()
  @ManyToOne("Word", { eager: false, nullable: true })
  word?: null | Relation<Word>;
}
