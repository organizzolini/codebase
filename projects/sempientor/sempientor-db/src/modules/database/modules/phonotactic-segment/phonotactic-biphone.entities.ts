import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { COUNT_TRANSFORMER } from "./phonotactic-segment.constants";

// 🧬 Entities

/**
 * One adjacent pair of segments in a syllable, with its count and its share of the preceding segment's pairs.
 *
 * `^` and `$` stand for the syllable edges. The natural key is the pair; shares per preceding segment sum to one.
 */
@Entity({
  comment:
    "One adjacent segment pair in a syllable with its learned probability",
  name: "phonotactic_biphones",
})
@Unique("phonotactic_biphones_preceding_following", ["preceding", "following"])
export class PhonotacticBiphone extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "The segment that comes second, or the end marker",
  })
  following!: string;

  @Column("bigint", {
    comment: "How many word transcriptions pair the two segments",
    transformer: COUNT_TRANSFORMER,
  })
  occurrences!: number;

  @Column("text", {
    comment: "The segment that comes first, or the start marker",
  })
  preceding!: string;

  @Column("double precision", {
    comment: "The share of the preceding segment's pairs it accounts for",
  })
  probability!: number;
}
