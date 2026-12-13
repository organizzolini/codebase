// 🏷️ Types

import type { GrammaticalAxis } from "./modules/grammatical-axis/grammatical-axis.entities";
import type { GrammaticalExample } from "./modules/grammatical-axis/grammatical-example.entities";

/** A grammar as seeded: a value name per axis, or null. */
export type GrammarSeed = Readonly<
  Record<GrammaticalAxisKey, null | string>
> & {
  readonly emoji: string;
  /** In order; the first is rank 1. */
  readonly examples: readonly string[];
  readonly note: string;
};

/** The chosen value name on each axis, or null. */
export type GrammarValueNames = Readonly<
  Record<GrammaticalAxisKey, null | string>
>;

/** The axis values a grammar chooses; null leaves one open. */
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

/** The nine axes of a grammar, also its relation names. */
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
  /** In order; the first is rank 1. */
  readonly examples: readonly string[];
  /** The display name in Title Case; the slug derives from it. */
  readonly name: string;
  readonly note: string;
}
