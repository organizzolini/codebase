import { Column, Entity, Unique } from "typeorm";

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
