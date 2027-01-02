import { Column, Entity, Index, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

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
