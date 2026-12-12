import type { SurveyCommandOptions } from "./survey.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The options each kind accepts; any other set is refused. */
export const KIND_OPTIONS = {
  morphological: [
    "form",
    "language",
    "maximumCandidatesPerSense",
    "maximumDepth",
    "minimumProductivity",
  ],
  phonotactic: [
    "limit",
    "maximumCoda",
    "maximumNucleus",
    "maximumOnset",
    "minimumCount",
  ],
  semantic: ["axis", "bins", "limit", "partOfSpeech", "size"],
} as const satisfies Record<string, readonly (keyof SurveyCommandOptions)[]>;

/** An option's name as the flag a person types, `maximumOnset` as `--maximum-onset`. */
export const toFlag = (name: string): string =>
  `--${name.replaceAll(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;

/** How many of the best gaps a phonotactic survey logs. */
export const TOP_GAPS = 10;
