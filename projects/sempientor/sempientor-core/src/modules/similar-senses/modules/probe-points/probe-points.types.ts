// 🏷️ Types

import type { probePointsInputSchema } from "./probe-points.constants";
import type { z } from "zod";

/** A probe after its checks, defaults filled. */
export type CheckedProbePointsInput = z.output<typeof probePointsInputSchema>;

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

/** A sense, scaled by a signed weight, in the combination. */
export interface ProbeOperand {
  /** The attested sense. */
  readonly senseId: string;

  /** What the unit vector is scaled by; negative subtracts. Defaults to 1. */
  readonly weight?: number;
}

/** What a probe may be told; `count` defaults to ten. */
export type ProbePointsInput = z.input<typeof probePointsInputSchema>;
