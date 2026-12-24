import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from "typeorm";

import { PostgresqlDeletableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../database/database.constants";

import type { Word } from "../dictionary/modules/word/word.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/** The periods an author is grouped into for filtering and sorting. */
export const authorEra = {
  archaic: "Archaic",
  classical: "Classical",
  imperial: "Imperial",
  late: "Late",
  medieval: "Medieval",
  neoLatin: "Neo-Latin",
} as const;

/** Union of allowed author era string literals. */
export type AuthorEra = (typeof authorEra)[keyof typeof authorEra];

export const authorEras = Object.values(authorEra) as AuthorEra[];

/**
 * Represents an author of Latin literature. Its natural key is the unique slug.
 */
@Entity({
  comment: "An author of Latin literature",
  name: "authors",
})
@Unique("authors_natural_key", ["slug"])
export class Author extends PostgresqlDeletableEntity {
  @Column("bigint", {
    comment: "The year the author died, or their floruit end, negative for BCE",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  endYear?: null | number;

  @Column({
    comment:
      "The period the author belongs to, derived from startYear and endYear",
    enum: authorEras,
    nullable: true,
    type: "enum",
  })
  @Index()
  era?: AuthorEra | null;

  @Column("varchar", {
    comment: "The author's full name, where the source gives one",
    length: 128,
    nullable: true,
  })
  fullName?: null | string;

  @Column("jsonb", { comment: "Unstructured metadata", nullable: true })
  metadata?: null | Record<string, unknown>;

  @Column("varchar", { comment: "The display name of the author", length: 64 })
  @Index()
  name!: string;

  @Column("varchar", {
    comment: "Unique slug identifier (e.g. 'caesar')",
    length: 64,
  })
  slug!: string;

  @Column("bigint", {
    comment: "The year the author was born, or their floruit, negative for BCE",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  startYear?: null | number;

  @OneToMany("Text", "author", { cascade: true })
  texts!: Text[];
}

/** The sources a text can be ingested from. */
export const textCollection = {
  csel: "CSEL",
  edcs: "EDCS",
  perseus: "Perseus",
  theLatinLibrary: "The Latin Library",
} as const;

/** Union of allowed text collection string literals. */
export type TextCollection =
  (typeof textCollection)[keyof typeof textCollection];

export const textCollections = Object.values(
  textCollection,
) as TextCollection[];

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

/**
 * Represents a text or a collection of texts (like a book or corpus). Its natural key is the unique slug.
 */
@Entity({
  comment: "A hierarchical literary work (corpus, book, text, poem, etc.)",
  name: "texts",
})
@Unique("texts_natural_key", ["slug"])
export class Text extends PostgresqlDeletableEntity {
  @Index()
  @JoinColumn({ name: "author_id" })
  @ManyToOne("Author", "texts", { eager: true, onDelete: "CASCADE" })
  author!: Relation<Author>;

  @OneToMany("Text", "parentText", { cascade: true })
  childTexts!: Text[];

  @Column({
    comment: "The source the text was ingested from",
    enum: textCollections,
    nullable: true,
    type: "enum",
  })
  @Index()
  collection?: null | TextCollection;

  @Column("varchar", {
    comment: "The edition's name or series, where the source gives one",
    nullable: true,
  })
  edition?: null | string;

  @Column("varchar", {
    comment: "The editors named by the source edition",
    nullable: true,
  })
  editors?: null | string;

  @Column("bigint", {
    comment:
      "The year an inscription is dated from, negative for BCE, null otherwise",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  endYear?: null | number;

  @Column("varchar", {
    comment: "The find-spot of an inscription, null otherwise",
    nullable: true,
  })
  findSpot?: null | string;

  @Column("varchar", {
    comment: "The EDCS type of an inscription, null otherwise",
    nullable: true,
  })
  @Index()
  inscriptionType?: null | string;

  @Column("bigint", {
    comment: "The number of lines in the text",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  lineCount?: null | number;

  @OneToMany("Line", "text", { cascade: true })
  lines!: Line[];

  @Column("varchar", {
    comment: "The material of an inscription, null otherwise",
    nullable: true,
  })
  @Index()
  material?: null | string;

  @Column("jsonb", { comment: "Unstructured metadata", nullable: true })
  metadata?: null | Record<string, unknown>;

  @Index()
  @JoinColumn({ name: "parent_text_id" })
  @ManyToOne("Text", "childTexts", {
    eager: false,
    nullable: true,
    onDelete: "CASCADE",
  })
  parentText?: null | Relation<Text>;

  @Column("bigint", {
    comment: "The year the edition was printed",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  printYear?: null | number;

  @Column("varchar", {
    comment: "The province an inscription was found in, null otherwise",
    nullable: true,
  })
  @Index()
  province?: null | string;

  @Column("varchar", {
    comment: "The publisher of the source edition",
    nullable: true,
  })
  publisher?: null | string;

  @Column("bigint", {
    comment: "The number of Tokens linked to a dictionary Word",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  recognisedWordCount?: null | number;

  @Column("varchar", {
    comment: "Unique slug identifier (e.g. 'caesar/de bello gallico')",
    length: 128,
  })
  slug!: string;

  @Column("bigint", {
    comment:
      "The year an inscription is dated to, negative for BCE, null otherwise",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  startYear?: null | number;

  @Column("varchar", { comment: "The title of the text", length: 128 })
  title!: string;

  @Column("varchar", {
    comment:
      "The structural type of the text (e.g. 'book', 'text', 'collection')",
    default: "text",
    length: 32,
  })
  type!: string;

  @Column("bigint", {
    comment: "The number of word Tokens in the text",
    nullable: true,
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  @Index()
  wordCount?: null | number;

  @Column("varchar", {
    comment: "The standard work identifier, such as the CTS URN",
    nullable: true,
  })
  workIdentifier?: null | string;
}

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
