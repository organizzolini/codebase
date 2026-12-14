// 🏷️ Types

/** The rendered summaries: the index first, then one file per survey. */
export interface RenderedSummaries {
  /** How many surveys are summarized. */
  readonly count: number;

  /** The files, the index first. */
  readonly files: readonly SummaryFile[];
}

/** One file of the rendered summaries. */
export interface SummaryFile {
  /** The file name, with no folder. */
  readonly name: string;

  /** The file's Markdown text. */
  readonly text: string;
}

/** A survey and the counts its summary reports, all of them over its readings. */
export interface SurveyCounts {
  /** Readings a person approved. */
  readonly approved: number;

  /** Approved readings that still have no definition. */
  readonly awaitingDefinition: number;

  /** Readings no one has decided. */
  readonly awaitingReview: number;

  /** Readings whose spelling breaks English spelling. */
  readonly breaksSpelling: number;

  /** Approved readings with a definition, which the dictionary lists. */
  readonly coinages: number;

  /** Readings whose form is already a word. */
  readonly existingWord: number;

  /** Readings the survey composed. */
  readonly generated: number;

  /** Readings with a meaning judgment. */
  readonly judged: number;

  /** The survey's kind. */
  readonly kind: string;

  /** Readings whose form is a word but no sense of it is near the meaning. */
  readonly newSense: number;

  /** The parameters the survey ran under. */
  readonly parameters: Readonly<Record<string, unknown>>;

  /** Readings whose base word's part of speech is one the affix selects. */
  readonly partOfSpeechMatches: number;

  /** Readings a person rejected. */
  readonly rejected: number;
}

/** How far a survey's meaning judgments have gone. */
export type SurveyState = "empty" | "judged" | "partial" | "untried";
