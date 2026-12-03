import { Column } from "typeorm";

import { SymbolicEntity } from "../symbolic/symbolic.entity";

/** The base of every lookup table: a named value, such as a season or a suit. */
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
