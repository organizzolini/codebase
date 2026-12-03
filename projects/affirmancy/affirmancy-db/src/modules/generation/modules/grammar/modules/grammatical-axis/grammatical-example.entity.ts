import { Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../database/modules/number-transformer/bigint-number-transformer.constants";

/** The columns every grammatical example table shares; each subclass adds its parent. */
export abstract class GrammaticalExample extends PostgresqlUpdatableEntity {
  /** The row this example belongs to. */
  abstract parent: PostgresqlUpdatableEntity;

  @Column("bigint", {
    comment: "The example's 1-based rank among its parent's examples",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  rank!: number;

  @Column("text", {
    comment: "The example sentence pattern, with {placeholders}",
  })
  text!: string;
}
