import { Column, Entity, Index, ManyToOne, OneToMany } from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/database.constants";

import type { Author } from "../author/author.entities";
import type { Text } from "../text/text.entities";
import type { Token } from "../token/token.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * Represents a single line of text from a classical Latin work. Its natural key is its text and index.
 */
@Entity({
  comment: "A single line of classical Latin literature",
  name: "lines",
})
@Index("lines_natural_key", ["text", "index"], { unique: true })
export class Line extends PostgresqlDeletableEntity {
  @Index()
  @ManyToOne("Author", { eager: false, onDelete: "CASCADE" })
  author!: Relation<Author>;

  @Column("varchar", { comment: "The raw text data content of the line" })
  data!: string;

  @Column("bigint", {
    comment: "The sequential 0-based index of the line within its text",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  index!: number;

  @Column("varchar", {
    comment:
      "The display label for the line (e.g. section number or roman numeral)",
    length: 32,
  })
  label!: string;

  @ManyToOne("Text", "lines", { eager: true, onDelete: "CASCADE" })
  text!: Relation<Text>;

  @OneToMany("Token", "line", { cascade: true })
  tokens!: Token[];
}
