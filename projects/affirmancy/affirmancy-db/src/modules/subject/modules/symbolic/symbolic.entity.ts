import { Check, Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  SYMBOL_CHECK_EXPRESSION,
  SYMBOL_CHECK_NAME,
} from "../../../database/database.constants";

/**
 * The two optional columns every subject and lookup row carries besides its
 * emoji, which a subject requires and a lookup may omit. Values are stored
 * exactly as given, variation selectors included. A symbol is a text glyph: a
 * check rejects white space, U+FE0F and the emoji-only blocks.
 */
@Check(SYMBOL_CHECK_NAME, SYMBOL_CHECK_EXPRESSION)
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
