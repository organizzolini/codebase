// 🏷️ Types

import type {
  Instance,
  MatchedInstance,
  UnmatchedInstance,
} from "../instance-discovery/instance-discovery.types";
import type { TemplateDefinition } from "../template-discovery/template-discovery.types";
import type {
  InstanceScore,
  RunTotal,
  ScoredFileResult,
  ValidationFileResult,
} from "@conformetry/interface";

/** Every finding one matched instance produced, kept with the instance. */
export interface InstanceFileResults {
  /** How many of its files a selected language compared. */
  readonly comparedCount: number;
  readonly fileResults: ValidationFileResult[];
  readonly instance: MatchedInstance;
  /** Combined weight of everything this instance's template asked for. */
  readonly totalWeight: number;
}

/** An instance with its inferred placeholders substituted. */
export interface PlaceholderInference {
  readonly instance: MatchedInstance;
  /** The stand-in of every placeholder nothing revealed, keyed by name. */
  readonly missing: Record<string, string>;
}

/** Arguments for one validation run. */
export interface RunValidationArguments {
  /**
   * Directories and files to validate. Callers expand their own globs, so this
   * package never needs to know what a workspace is.
   */
  readonly instances: Instance[];
  /**
   * Language names (`typescript`, `json`, …) to restrict the run to. Every
   * language runs when this is absent or empty.
   */
  readonly languageNames?: string[];
  /** How Python is started: `python3` in the current directory when absent. */
  readonly python?: {
    readonly command?: string | undefined;
    readonly workingDirectory?: string | undefined;
  };
  /**
   * Templates instances are matched against. Supplied, not read from a root,
   * since each template's location belongs to its generator.
   */
  readonly templates: TemplateDefinition[];
  /**
   * Lowest score any instance may have, unless its template or its instance
   * group says otherwise. The weakest of the three levels.
   */
  readonly threshold?: number;
}

/** The outcome of one validation run. */
export interface RunValidationResult {
  /** Every directory that was compared against a template. */
  readonly checkedPaths: string[];
  /** How many files a selected language compared. */
  readonly comparedCount: number;
  readonly fileResults: ScoredFileResult[];
  readonly ok: boolean;
  /** One score per matched instance, in the order they were matched. */
  readonly scores: InstanceScore[];
  /** Run-level figures over `scores`, printed beneath the score summary. */
  readonly total: RunTotal;
  /**
   * Instances matching no template, or two equally well. Matching nothing means
   * the instance drifted or the glob is wrong.
   */
  readonly unmatched: UnmatchedInstance[];
}
