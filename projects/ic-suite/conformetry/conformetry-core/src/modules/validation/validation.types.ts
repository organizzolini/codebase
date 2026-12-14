// 🏷️ Types

import type {
  Instance,
  MatchedInstance,
  UnmatchedInstance,
} from "../instance-discovery/instance-discovery.types";
import type { TemplateDefinition } from "../template-discovery/template-discovery.types";
import type {
  InstanceScore,
  ValidationFileResult,
} from "@conformetry/interface";

/** Every finding one matched instance produced, kept with the instance. */
export interface InstanceFileResults {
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

/** Run-level figures summed across every scored instance. */
export interface RunTotal {
  /** Combined weight of every failed requirement across the run. */
  readonly failedWeight: number;
  /** Share of the run's requirements honoured, from 0 to 1. */
  readonly score: number;
  /** Combined weight of every requirement checked across the run. */
  readonly totalWeight: number;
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

/** A file result with the figures the report prints beside it. */
export interface ScoredFileResult extends ValidationFileResult {
  /** Combined weight of the findings this file reports. */
  readonly failedWeight: number;
  /** Share of the file's requirements it honoured, from 0 to 1. */
  readonly score: number;
}

/** A run's file results and total, with the figures the report prints. */
export interface ScoredRun {
  readonly fileResults: ScoredFileResult[];
  readonly total: RunTotal;
}

/** Arguments for scoring one matched instance. */
export interface ScoreInstanceArguments {
  readonly fileResults: ValidationFileResult[];
  readonly instance: MatchedInstance;
  /** Run-level threshold, from a `--threshold` flag. The weakest level. */
  readonly runThreshold?: number | undefined;
  readonly totalWeight: number;
}

/** Arguments for scoring every matched instance of a run. */
export interface ScoreInstancesArguments {
  readonly groups: InstanceFileResults[];
  /** Run-level threshold, from a `--threshold` flag. The weakest level. */
  readonly runThreshold?: number | undefined;
}

/** Arguments for adding the report's figures to a run. */
export interface ScoreRunArguments {
  readonly fileResults: ValidationFileResult[];
  readonly scores: InstanceScore[];
}
