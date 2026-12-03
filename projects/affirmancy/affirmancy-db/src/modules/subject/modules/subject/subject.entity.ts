import { Column, Unique } from "typeorm";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { SymbolicEntity } from "../symbolic/symbolic.entity";

/**
 * The base of every kind of subject. It is not an entity: each kind is its own
 * table, with these columns and its own. Slug, name and rank are unique in the
 * table; the rank is checked at commit. A subclass names its type in the
 * static `subjectType`.
 */
@Unique(["rank"], { deferrable: "INITIALLY DEFERRED" })
export abstract class Subject extends SymbolicEntity {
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
