import { Column } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { SymbolicEntity } from "../symbolic/symbolic.entity";

/** The base of the subject supertype: what names and places a subject within its category. */
export abstract class SubjectBase extends SymbolicEntity {
  @Column("varchar", {
    comment: "The subject's display name, in Title Case (e.g. 'The Fool')",
    length: 128,
  })
  name!: string;

  @Column("bigint", {
    comment: "The subject's rank within its category",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  rank!: number;

  @Column("varchar", {
    comment: "The subject's identifier, lower kebab case (e.g. 'the-fool')",
    length: 128,
  })
  slug!: string;
}
