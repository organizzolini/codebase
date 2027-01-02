import type { morphemeKind } from "./morpheme.constants";

// 🏷️ Types

/** Union of morpheme kind values. */
export type MorphemeKind = (typeof morphemeKind)[keyof typeof morphemeKind];
