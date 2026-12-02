// 🏷️ Types

import type { GrammaticalAxis } from "./grammatical-axis.entity";
import type { GrammaticalExample } from "./grammatical-example.entity";

/** The axis values one grammar chooses; null leaves an axis to the model. */
export type GrammaticalAxisChoice = Readonly<
  Record<GrammaticalAxisKey, GrammaticalAxis | null>
>;

/** One axis: its tables and its seed values. */
export interface GrammaticalAxisDefinition {
  readonly axis: GrammaticalAxisKey;
  readonly axisEntity: new () => GrammaticalAxis;
  readonly exampleEntity: new () => GrammaticalExample;
  readonly seeds: readonly GrammaticalAxisSeed[];
}

/** The nine axes a grammar chooses a value on; also its relation names. */
export type GrammaticalAxisKey =
  | "aspect"
  | "deixis"
  | "form"
  | "mood"
  | "number"
  | "person"
  | "polarity"
  | "tense"
  | "voice";

/** The seeded rows of each axis, by value name. */
export type GrammaticalAxisRows = ReadonlyMap<
  GrammaticalAxisKey,
  ReadonlyMap<string, GrammaticalAxis>
>;

/** One value on an axis, as seeded. */
export interface GrammaticalAxisSeed {
  readonly description: string;
  /** In order; the first is position 1. */
  readonly examples: readonly string[];
  readonly name: string;
}

/** One affirmation grammar, as seeded: a value name per axis, or null to leave it to the model. */
export type GrammaticalCombinationSeed = Readonly<
  Record<GrammaticalAxisKey, null | string>
> & {
  readonly description: string;
  readonly emoji: string;
  /** In order; the first is position 1. */
  readonly examples: readonly string[];
};
