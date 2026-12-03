import { Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

/** The columns every grammatical axis table shares: a named value with a note for the model. */
export abstract class GrammaticalAxis extends PostgresqlUpdatableEntity {
  @Column("varchar", {
    comment: "The value's display name, in Title Case (e.g. 'Indicative')",
    length: 32,
    unique: true,
  })
  name!: string;

  @Column("text", {
    comment: "The instruction given to the model when this value applies",
  })
  note!: string;

  @Column("varchar", {
    comment: "The value's identifier, lower kebab case (e.g. 'indicative')",
    length: 32,
    unique: true,
  })
  slug!: string;
}
