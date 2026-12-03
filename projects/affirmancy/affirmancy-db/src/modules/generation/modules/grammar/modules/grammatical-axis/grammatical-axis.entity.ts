import { Check, Column } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  SLUG_CHECK_EXPRESSION,
  SLUG_CHECK_NAME,
} from "../../../../../database/database.constants";

/** The columns every grammatical axis table shares: a named value with a note for the model. */
@Check(SLUG_CHECK_NAME, SLUG_CHECK_EXPRESSION)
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
