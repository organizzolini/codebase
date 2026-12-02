import { Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/** The columns every grammatical axis table shares: a named, described value. */
export abstract class GrammaticalAxis extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "The instruction given to the model when this value applies",
  })
  description!: string;

  @Column("varchar", {
    comment: "The value's identifier, upper snake case (e.g. 'INDICATIVE')",
    length: 32,
    unique: true,
  })
  name!: string;
}
