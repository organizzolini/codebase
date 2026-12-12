// 🏷️ Types

/** The parsed `survey` options; each is optional. */
export interface SurveyCommandOptions {
  /** Only this affix spelling, without hyphens. */
  readonly form?: string;

  /** The language of the affixes and words. */
  readonly language?: string;

  /** The most bases one sense is applied to. */
  readonly maximumCandidatesPerSense?: number;

  /** The most affixes a candidate may carry. */
  readonly maximumDepth?: number;

  /** The fewest members an affix sense needs to compose. */
  readonly minimumProductivity?: number;
}
