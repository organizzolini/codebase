// 🏷️ Types

import type { SubjectSeed } from "../../../../subject.types";

/** A rune, as seeded; `symbol` is the glyph. */
export interface RuneSeed extends SubjectSeed {
  /** The name of the rune's aett. */
  readonly aett: string;
  readonly letter: string;
}
