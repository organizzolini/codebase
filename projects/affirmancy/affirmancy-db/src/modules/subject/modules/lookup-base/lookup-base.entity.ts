import { Check, Column } from "typeorm";

import {
  EMOJI_CHECK_EXPRESSION,
  EMOJI_CHECK_NAME,
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
} from "../../../database/database.constants";
import { SymbolicEntity } from "../symbolic/symbolic.entity";

/**
 * The base of every lookup table: a named value, such as a season or a suit.
 * The slug is kebab case and a stated emoji only emoji characters, each checked.
 */
@Check(EMOJI_CHECK_NAME, EMOJI_CHECK_EXPRESSION)
@Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
export abstract class LookupBase extends SymbolicEntity {
  @Column("varchar", {
    comment: "The emoji, with any variation selector kept",
    length: 32,
    nullable: true,
  })
  emoji!: null | string;

  @Column("varchar", {
    comment: "The value's display name, in Title Case (e.g. 'Spring')",
    length: 64,
    unique: true,
  })
  name!: string;

  @Column("varchar", {
    comment: "The value's identifier, lower kebab case (e.g. 'spring')",
    length: 64,
    unique: true,
  })
  slug!: string;
}
