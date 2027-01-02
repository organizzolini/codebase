import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  COUNT_TRANSFORMER,
  syllableSlots,
} from "./phonotactic-segment.constants";

import type { SyllableSlot } from "./phonotactic-segment.types";

// 🧬 Entities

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
