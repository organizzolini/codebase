// 🏷️ Types

/** The rendered summaries: the index first, then one file per survey. */
export interface RenderedSummaries {
  /** How many surveys are summarized. */
  readonly count: number;

  /** The files, the index first. */
  readonly files: readonly SummaryFile[];
}

/** What one assay did to the candidates it could judge. */
export interface StageCounts {
  /** Candidates the assay failed. */
  readonly failed: number;

  /** Candidates the assay passed. */
  readonly passed: number;

  /** Candidates the assay could judge. */
  readonly total: number;
}

/** One file of the rendered summaries. */
export interface SummaryFile {
  /** The file name, with no folder. */
  readonly name: string;

  /** The file's Markdown text. */
  readonly text: string;
}

/** A survey and the counts its summary reports. */
export interface SurveyCounts {
  /** Candidates an approved decision or a coinage covers. */
  readonly approved: number;

  /** Candidates that failed attestation. */
  readonly attestationFailed: number;

  /** Candidates that passed attestation. */
  readonly attestationPassed: number;

  /** Survivors with no decision and no coinage yet. */
  readonly awaitingReview: number;

  /** Coinages recorded for the survey's candidates. */
  readonly coinages: number;

  /** Candidates that passed form blocking and attestation. */
  readonly eligible: number;

  /** Candidates that failed form blocking. */
  readonly formFailed: number;

  /** Candidates that passed form blocking. */
  readonly formPassed: number;

  /** Candidates the survey generated. */
  readonly generated: number;

  /** The cells a semantic survey cut its space into, null for any other survey. */
  readonly grid?: null | {
    readonly cells: number;
    readonly occupied: number;
  };

  /** The survey's kind. */
  readonly kind: string;

  /** Eligible candidates whose newest meaning verdict is failed. */
  readonly meaningFailed: number;

  /** Eligible candidates whose newest meaning verdict is passed. */
  readonly meaningPassed: number;

  /** Candidates an attested word occupies. */
  readonly occupied: number;

  /** The parameters the survey ran under. */
  readonly parameters: Readonly<Record<string, unknown>>;

  /** Candidates a person rejected. */
  readonly rejected: number;
}

/** How far a survey's assays have gone. */
export type SurveyState =
  | "assayed"
  | "empty"
  | "inapplicable"
  | "partial"
  | "untried";
