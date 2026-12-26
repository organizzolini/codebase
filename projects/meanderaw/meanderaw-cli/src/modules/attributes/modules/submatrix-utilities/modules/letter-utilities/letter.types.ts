import type {
  LetterAttributeKey,
  SubmatrixWindow,
} from "../../../../attributes.types";
import type { LETTER_SCRIPTS } from "./letter.constants";

// 🏷️ Types

/** Corner a glyph's strokes run toward, flipped for other corners. */
export type LetterCorner =
  | "Northeast"
  | "Northwest"
  | "Southeast"
  | "Southwest";

/** Inputs a letter service supplies for its sixteen evaluators. */
export interface LetterDefinition {
  readonly aliases?: Readonly<Partial<Record<LetterOrientationName, string>>>;
  readonly glyph: string;
  readonly key: (name: LetterOrientationName) => LetterAttributeKey;
  /** The letter and form, such as `ainFinal`. */
  readonly prefix: string;
  readonly script: LetterScript;
  readonly shape: string;
  readonly template: readonly string[];
}

/** A letter's own facts, its key a prefix its script service completes. */
export interface LetterFacts<Script extends LetterScript> {
  readonly aliases?: Readonly<Partial<Record<LetterOrientationName, string>>>;
  readonly glyph: string;
  readonly prefix: LetterPrefix<Script>;
  readonly shape: string;
  readonly template: readonly string[];
}

/** Flip drawing a glyph at a non-base corner. */
export type LetterFlip = "east to west" | "north to south";

/** One of sixteen orientations: corner, flips, rotation, template, window. */
export interface LetterOrientation {
  readonly corner: LetterCorner;
  readonly flips: readonly LetterFlip[];
  readonly name: LetterOrientationName;
  readonly rotation: LetterRotation;
  readonly template: readonly string[];
  readonly window: SubmatrixWindow;
}

/** Key fragment: corner, then rotation word; none if unturned. */
export type LetterOrientationName = `${LetterCorner}${"" | LetterTurn}`;

/** Each key's start before its orientation, for the letters of one script. */
export type LetterPrefix<Script extends LetterScript> =
  LetterAttributeKey extends infer Key
    ? Key extends `${infer Prefix}Southeast${Script}Count`
      ? Prefix
      : never
    : never;

/** A clockwise rotation of a glyph, `None` leaving it unturned. */
export type LetterRotation = "None" | LetterTurn;

/** A script whose letters are drawn as glyph templates: see {@link LETTER_SCRIPTS}. */
export type LetterScript = keyof typeof LETTER_SCRIPTS;

/** Clockwise turn: a quarter, a half, or three quarters. */
export type LetterTurn = "Half" | "Quarter" | "ThreeQuarter";
