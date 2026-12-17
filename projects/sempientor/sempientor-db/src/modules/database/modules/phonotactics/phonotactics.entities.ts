import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

// 🧬 Entities

/** Where in a syllable a segment sits. */
export const syllableSlot = {
  coda: "coda",
  nucleus: "nucleus",
  onset: "onset",
} as const;

/** Union of syllable slot values. */
export type SyllableSlot = (typeof syllableSlot)[keyof typeof syllableSlot];

/** The syllable slots, as the enum column lists them. */
export const syllableSlots = Object.values(syllableSlot);

/** Transformer that reads a bigint column back as a number. */
const COUNT_TRANSFORMER = {
  from: Number,
  to: (value: number): number => value,
};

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

/**
 * One segment at one syllable position, with how many word transcriptions put it there and its share of that position.
 *
 * The natural key is slot, index and segment; shares per position sum to one.
 */
@Entity({
  comment: "One segment at one syllable position with its learned probability",
  name: "phonotactic_segments",
})
@Unique("phonotactic_segments_slot_index_segment", [
  "slot",
  "slotIndex",
  "segment",
])
export class PhonotacticSegment extends PostgresqlUpdatableEntity {
  @Column("bigint", {
    comment: "How many word transcriptions put the segment at the position",
    transformer: COUNT_TRANSFORMER,
  })
  occurrences!: number;

  @Column("double precision", {
    comment: "The share of the position's occurrences it accounts for",
  })
  probability!: number;

  @Column("text", { comment: "The phoneme as the IPA transcription writes it" })
  segment!: string;

  @Column({
    comment: "The part of the syllable the position is in",
    enum: syllableSlots,
    enumName: "syllable_slot",
    type: "enum",
  })
  slot!: SyllableSlot;

  @Column("smallint", {
    comment: "The position counted from the slot's start, from zero",
  })
  slotIndex!: number;
}
