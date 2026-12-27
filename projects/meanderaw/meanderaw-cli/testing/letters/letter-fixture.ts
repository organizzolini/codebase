import type { LetterScript } from "../../src/modules/attributes/modules/submatrix-utilities/modules/letter-utilities/letter.types";

// 🏷️ Types

/** A letter as drawn, with orientation names joined by spaces. */
export interface LetterFixture {
  /** The orientations each alias is listed on. */
  readonly aliases: readonly (readonly [alias: string, names: string])[];
  /** The orientations each Code, holding one isolated copy, draws. */
  readonly orientations: Readonly<Record<string, string>>;
  readonly prefix: string;
  readonly script: LetterScript;
}
