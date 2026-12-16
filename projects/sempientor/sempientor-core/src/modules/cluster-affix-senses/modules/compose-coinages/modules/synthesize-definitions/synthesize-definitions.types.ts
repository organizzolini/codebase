// 🏷️ Types

import type { MorphemeSequence } from "../semant/modules/morphemize-word/morphemize-word.types";

/** A synthesis that passed its checks, or the reason it did not. */
export type CheckedSynthesis =
  | { readonly reason: string }
  | { readonly synthesis: Synthesis };

/** What the model inferred for one reading of the word. */
export interface Synthesis {
  /** Other plausible definitions, at most the cap. */
  readonly alternatives: string[];

  /** How the senses of the morphemes compose. */
  readonly commentary: string;
  readonly partOfSpeech: string;
  readonly primary: string;
}

/** A reading left without a synthesis, and why. */
export interface SynthesisFailure {
  readonly reason: string;

  /** The 0-based index in the sequences given; the prompt numbers from 1. */
  readonly sequence: number;
}

/** What a request found: syntheses per reading, or that none was possible. */
export interface SynthesizedDefinitions {
  /** The readings the model could not give a synthesis. */
  readonly failed: SynthesisFailure[];

  /** The model that wrote, empty when no request was sent. */
  readonly model: null | string;

  /** Whether the word had a reading to synthesize from. */
  readonly outcome: "no-sequences" | "synthesized";

  /** Requests sent, one per word at most. */
  readonly requests: number;

  /** One synthesis per reading kept, in the order given. */
  readonly synthesized: SynthesizedSequence[];

  /** The implementation that wrote, null when no request was sent. */
  readonly version: null | string;
  readonly word: string;
}

/** What a request is told; the sequences are the morphemize word output. */
export interface SynthesizeDefinitionsInput {
  readonly limit?: number;
  readonly sequences: readonly MorphemeSequence[];
  readonly word: string;
}

/** A synthesis keyed to the reading of the word it describes. */
export interface SynthesizedSequence extends Synthesis {
  /** The 0-based index in the sequences given. */
  readonly sequence: number;
}
