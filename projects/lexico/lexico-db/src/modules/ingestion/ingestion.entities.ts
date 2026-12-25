import { Column, Entity, Index, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/**
 * One scraped file of a library source, before it is read into authors and works.
 */
@Entity({
  comment: "A file scraped from a library source",
  name: "library_sources",
})
@Unique("library_sources_natural_key", ["source", "path"])
export class LibrarySource extends PostgresqlUpdatableEntity {
  @Column("text", { comment: "The file as scraped" })
  content!: string;

  @Column("text", { comment: "Where the file sits within its source" })
  path!: string;

  @Column("text", { comment: "The library source it was scraped from" })
  source!: string;
}

/**
 * One cleaned library text, ready to be read into authors and works.
 */
@Entity({
  comment: "A cleaned text of a library source",
  name: "library_texts",
})
@Unique("library_texts_natural_key", ["source", "author", "path"])
export class LibraryText extends PostgresqlUpdatableEntity {
  @Column("text", { comment: "The author the text is filed under" })
  author!: string;

  @Column("text", { comment: "The text as markdown" })
  content!: string;

  /** What follows the author, without the `.md` extension. */
  @Column("text", { comment: "Where the text sits under its author" })
  path!: string;

  @Column("text", { comment: "The library source the text came from" })
  source!: string;
}

/**
 * One scraped Wiktionary page, kept so the dictionary can be rebuilt without scraping again.
 */
@Entity({
  comment: "A scraped Wiktionary page",
  name: "wiktionary_pages",
})
// The order pages are read in. TypeORM cannot declare expressions, so the
// migration creates it: `(lower(word) COLLATE "C", word COLLATE "C")`.
@Index("wiktionary_pages_word_order", { synchronize: false })
@Unique("wiktionary_pages_natural_key", ["word"])
export class WiktionaryPage extends PostgresqlUpdatableEntity {
  @Column("text", { comment: "The Wiktionary category the word was listed in" })
  category!: string;

  @Column("text", { comment: "The page's link on Wiktionary" })
  href!: string;

  @Column("text", { comment: "The page's HTML" })
  html!: string;

  /** Case matters: `Amor` and `amor` are different pages. */
  @Column("text", { comment: "The word the page is for" })
  word!: string;
}
