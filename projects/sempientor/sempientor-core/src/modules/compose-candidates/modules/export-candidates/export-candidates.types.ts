// 🏷️ Types

import type { exportCandidatesInputSchema } from "./export-candidates.constants";
import type { z } from "zod";

/** An empty cell's bounds and nearest senses. */
export interface CandidateCell {
  /** The cell's bin and edges on each axis. */
  readonly bounds: readonly {
    readonly axis: string;
    readonly bin: number;
    readonly bins: number;
    readonly from: number;
    readonly to: number;
  }[];

  /** The domain senses nearest the cell's centre. */
  readonly neighbors: readonly {
    readonly distance: number;
    readonly lemma: string;
    readonly partOfSpeech: string;
  }[];
}

/** A candidate with the evidence a reviewer needs. */
export interface CandidateEvidence {
  /** Where attestation found the form used, null if it did not. */
  readonly attestationSource: null | string;

  /** The attestation assay verdict, null until assayed. */
  readonly attestationVerdict: null | string;

  /** The empty cell of a semantic survey the candidate stands for, null for any other. */
  readonly cell: CandidateCell | null;

  /** The recorded decision, null if none. */
  readonly currentDecision: null | string;

  /** The recorded definition, null if none or rejected. */
  readonly currentDefinition: null | string;

  /** The spelling of the candidate. */
  readonly form: string;

  /** The form blocking verdict, null until assayed. */
  readonly formVerdict: null | string;

  /** The candidate's id. */
  readonly id: string;

  /** When the latest meaning verdict was given, null if none. */
  readonly meaningAt: Date | null;

  /** The latest meaning verdict, null if no model judged it. */
  readonly meaningVerdict: null | string;

  /** The model that gave the latest meaning verdict. */
  readonly model: null | string;

  /** The version of that model. */
  readonly modelVersion: null | string;

  /** Attested words occupying the form. */
  readonly occupancies: number;

  /** The morphemes composing the candidate, in word order. */
  readonly parts: readonly CandidatePartEvidence[];

  /** How many words realize the applied senses. */
  readonly support: number;
}

/** One morpheme of a candidate and the sense applied. */
export interface CandidatePartEvidence {
  /** The induced definition of the applied sense, if any. */
  readonly definition: null | string;

  /** The morpheme's spelling. */
  readonly form: string;

  /** Where the morpheme sits in a word. */
  readonly kind: string;
}

/** A survey and the batch of its candidates to export. */
export type ExportCandidatesInput = z.input<typeof exportCandidatesInputSchema>;

/** The rendered export and what it holds. */
export interface ExportedCandidates {
  /** The candidates exported, in rank order. */
  readonly candidates: readonly CandidateEvidence[];

  /** How many candidates are in the batch. */
  readonly exported: number;

  /** The survey exported from. */
  readonly surveyId: string;

  /** The review file's text. */
  readonly text: string;

  /** How many candidates survive, before the batch limit. */
  readonly total: number;
}
