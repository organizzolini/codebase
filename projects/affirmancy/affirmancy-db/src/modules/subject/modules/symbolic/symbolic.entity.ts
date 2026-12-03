import { Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/**
 * The two optional columns every subject and lookup row carries besides its
 * emoji, which a subject requires and a lookup may omit. Values are stored
 * exactly as given, variation selectors included.
 */
export abstract class SymbolicEntity extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "A short note on what the row is or stands for",
    nullable: true,
  })
  note!: null | string;

  @Column("varchar", {
    comment:
      "The typographic symbol or glyph, with any variation selector kept",
    length: 32,
    nullable: true,
  })
  symbol!: null | string;
}
