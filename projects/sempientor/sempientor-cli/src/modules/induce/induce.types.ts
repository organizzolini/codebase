// 🏷️ Types

import type { ClusterAffixSensesInput } from "@codebase/sempientor-core";

/** The parsed `induce` options; each is optional. */
export interface InduceCommandOptions {
  /** How many affixes the run's window holds at most. */
  readonly affixes?: number;

  /** The model whose sense embeddings are clustered. */
  readonly embeddingModel?: string;

  /** Whether to redefine senses that already have a definition. */
  readonly force?: boolean;

  /** Only this affix spelling, without hyphens. */
  readonly form?: string;

  /** Only affixes of this kind. */
  readonly kind?: ClusterAffixSensesInput["kind"];

  /** The language of the affixes. */
  readonly language?: string;

  /** How many senses to define at most. */
  readonly limit?: number;

  /** The most embedded senses of one affix to cluster. */
  readonly maximumSenses?: number;

  /** How many affixes to skip before the window. */
  readonly offset?: number;
}
