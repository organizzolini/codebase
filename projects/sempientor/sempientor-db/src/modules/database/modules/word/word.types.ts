import type { pronunciationSource } from "./word.constants";

// 🏷️ Types

/** Union of pronunciation source values. */
export type PronunciationSource =
  (typeof pronunciationSource)[keyof typeof pronunciationSource];
