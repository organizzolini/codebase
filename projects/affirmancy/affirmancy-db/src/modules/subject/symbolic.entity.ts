import { Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/**
 * The four optional columns every subject and lookup row carries. Values are
 * stored exactly as given, emoji variation selectors included.
 */
export abstract class SymbolicEntity extends PostgresqlUpdatableEntity {
  @Column("varchar", {
    comment: "The emoji, with any variation selector kept",
    length: 32,
    nullable: true,
  })
  emoji!: null | string;

  @Column("text", {
    comment: "The full URL of a page that explains the row",
    nullable: true,
  })
  link!: null | string;

  @Column("text", {
    comment: "What the row means or stands for, in a phrase",
    nullable: true,
  })
  meaning!: null | string;

  @Column("varchar", {
    comment:
      "The typographic symbol or glyph, with any variation selector kept",
    length: 32,
    nullable: true,
  })
  symbol!: null | string;
}
