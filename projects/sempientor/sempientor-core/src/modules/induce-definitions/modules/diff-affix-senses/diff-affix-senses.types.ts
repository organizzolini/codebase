// 🏷️ Types

import type { diffAffixSensesInputSchema } from "./diff-affix-senses.constants";
import type { z } from "zod";

/** One affix: what was induced for it against what the dictionary lists. */
export interface AffixDiff {
  /** Senses in the dictionary's own entries for the affix. */
  readonly dictionarySenses: number;

  /** True when the two sets of senses do not pair off completely. */
  readonly diverges: boolean;

  /** The affix's spelling, without hyphens. */
  readonly form: string;

  /** Induced senses, defined or not. */
  readonly inducedSenses: number;

  /** The affix's kind of position. */
  readonly kind: string;

  /** Induced and dictionary senses that agree, best agreement first. */
  readonly matches: SenseMatch[];

  /** Induced senses with no definition yet, left out of the comparison. */
  readonly undefinedSenses: number;

  /** Dictionary glosses no induced sense agrees with. */
  readonly unmatchedDictionary: string[];

  /** Induced definitions no dictionary gloss agrees with. */
  readonly unmatchedInduced: InducedSense[];
}

/** What a diff run may be told. */
export type DiffAffixSensesInput = z.input<typeof diffAffixSensesInputSchema>;

/** What a diff run found, with one entry per affix. */
export interface DiffAffixSensesSummary {
  /** The affixes in alphabetical order. */
  readonly affixes: AffixDiff[];

  /** Affixes whose senses pair off completely. */
  readonly agreeing: number;

  /** Affixes whose senses do not pair off completely. */
  readonly diverging: number;
}

/** One induced sense row as the database returns it. */
export interface InducedRow {
  readonly definition: null | string;
  readonly form: string;
  readonly kind: string;
  readonly morphemeId: string;
  readonly position: number;
}

/** An induced sense that has a definition. */
export interface InducedSense {
  readonly definition: string;
  readonly position: number;
}

/** An induced sense paired with the dictionary gloss it agrees with. */
export interface SenseMatch {
  /** The dictionary's gloss. */
  readonly dictionaryGloss: string;

  /** The induced definition. */
  readonly inducedDefinition: string;

  /** The induced sense's place among its affix's senses. */
  readonly inducedPosition: number;

  /** The share of content words the two have in common. */
  readonly score: number;
}

/** The pairing of induced senses with dictionary glosses. */
export interface SenseMatching {
  readonly matches: SenseMatch[];
  readonly unmatchedDictionary: string[];
  readonly unmatchedInduced: InducedSense[];
}
