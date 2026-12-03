import { Check, Column, Unique } from "typeorm";

import {
  EMOJI_CHECK_EXPRESSION,
  EMOJI_CHECK_NAME,
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
} from "../../../database/database.constants";
import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { SymbolicEntity } from "../symbolic/symbolic.entity";

/**
 * The base of every subject kind, each its own table. Slug, name, rank and
 * emoji are unique per table; rank and emoji are checked at commit. A test
 * catches an emoji repeated across tables. The slug is kebab case and the
 * emoji only emoji characters, each checked.
 */
@Check(EMOJI_CHECK_NAME, EMOJI_CHECK_EXPRESSION)
@Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
@Unique(["rank"], { deferrable: "INITIALLY DEFERRED" })
@Unique(["emoji"], { deferrable: "INITIALLY DEFERRED" })
export abstract class Subject extends SymbolicEntity {
  @Column("varchar", {
    comment: "The subject's emoji, with any variation selector kept",
    length: 32,
  })
  emoji!: string;

  @Column("varchar", {
    comment: "The subject's display name, in Title Case (e.g. 'The Fool')",
    length: 128,
    unique: true,
  })
  name!: string;

  @Column("bigint", {
    comment: "The subject's rank among the subjects of its type",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  rank!: number;

  @Column("varchar", {
    comment: "The subject's identifier, lower kebab case (e.g. 'the-fool')",
    length: 128,
    unique: true,
  })
  slug!: string;
}
