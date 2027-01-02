import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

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
