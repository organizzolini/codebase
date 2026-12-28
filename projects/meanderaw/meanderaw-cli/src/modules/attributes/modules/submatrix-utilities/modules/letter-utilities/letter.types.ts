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

/** A letter ready to evaluate: its facts, its script, and its keys. */
export interface LetterDefinition extends LetterFacts {
  readonly key: (name: LetterOrientationName) => LetterAttributeKey;
  readonly script: LetterScript;
}

/** A letter as its script's table lists it. */
export interface LetterFacts {
  /** What an orientation also reads as, by orientation. */
  readonly aliases?: Readonly<Partial<Record<LetterOrientationName, string>>>;
  readonly glyph: string;
  /** The letter and form, such as `ainFinal`, that starts its keys. */
  readonly prefix: string;
  readonly shape: string;
  /** Upright glyph as hexadecimal Code digits, `.` outside it. */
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

/** A clockwise rotation of a glyph, `None` leaving it unturned. */
export type LetterRotation = "None" | LetterTurn;

/** A script whose letters are drawn as glyph templates: see {@link LETTER_SCRIPTS}. */
export type LetterScript = keyof typeof LETTER_SCRIPTS;

/** Clockwise turn: a quarter, a half, or three quarters. */
export type LetterTurn = "Half" | "Quarter" | "ThreeQuarter";
