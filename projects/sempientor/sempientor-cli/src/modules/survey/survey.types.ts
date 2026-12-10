// 🏷️ Types

/** The parsed `survey` options; each is optional. */
export interface SurveyCommandOptions {
  /** Only this affix spelling, without hyphens. */
  readonly form?: string;

  /** The language of the affixes and words. */
  readonly language?: string;

  /** The most gaps a phonotactic survey records. */
  readonly limit?: number;

  /** The most bases one sense is applied to. */
  readonly maximumCandidatesPerSense?: number;

  /** The most consonants closing a syllable. */
  readonly maximumCoda?: number;

  /** The most affixes a candidate may carry. */
  readonly maximumDepth?: number;

  /** The most segments in a syllable's nucleus. */
  readonly maximumNucleus?: number;

  /** The most consonants opening a syllable. */
  readonly maximumOnset?: number;

  /** The fewest word transcriptions that make a position or pair legal. */
  readonly minimumCount?: number;

  /** The fewest members an affix sense needs to compose. */
  readonly minimumProductivity?: number;
}
