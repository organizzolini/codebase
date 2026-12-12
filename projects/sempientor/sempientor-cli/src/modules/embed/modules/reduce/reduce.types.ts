// 🏷️ Types

/** The parsed `reduce` options; each is optional. */
export interface ReduceCommandOptions {
  /** The `name=positive vs negative` axes, in the order given. */
  readonly axis?: readonly string[];

  /** How many points to list. */
  readonly limit?: number;

  /** The part of speech the domain is kept to. */
  readonly partOfSpeech?: string;

  /** How many senses the domain holds at most. */
  readonly size?: number;
}
