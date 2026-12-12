// 🏷️ Types

import type {
  operandSchema,
  probePointsInputSchema,
} from "./probe-points.constants";
import type { z } from "zod";

/** One attested sense nearest the point, with its distance. */
export interface ProbeMatch {
  /** Cosine distance to the point; 0 is the same direction. */
  readonly distance: number;

  /** The definition of the sense. */
  readonly gloss: string;

  /** The headword of the sense. */
  readonly lemma: string;

  /** The part of speech of the sense's word. */
  readonly partOfSpeech: string;

  /** The sense's id. */
  readonly senseId: string;
}

/** A sense reference and signed weight; the weight defaults to 1. */
export type ProbeOperand = z.input<typeof operandSchema>;

/** What a probe may be told; `count` defaults to ten. */
export type ProbePointsInput = z.input<typeof probePointsInputSchema>;

/** A sense a reference may name, with what tells it apart. */
export interface ReferenceCandidate {
  /** Which numbered etymology the word sits under; 0 when unnumbered. */
  readonly etymologyNumber: number;

  /** The start of the definition. */
  readonly gloss: string;

  /** The sense's id. */
  readonly id: string;

  /** The headword. */
  readonly lemma: string;

  /** The part of speech of the word. */
  readonly partOfSpeech: string;

  /** The zero-based place among the word's senses. */
  readonly position: number;
}

/** A reference read apart: an id, or a lemma with qualifiers. */
export type SenseReference =
  | { readonly id: string }
  | {
      readonly lemma: string;
      readonly partOfSpeech: null | string;
      readonly position: null | number;
    };
