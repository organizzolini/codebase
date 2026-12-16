// 🏷️ Types

import type { ConfiguredDirectory } from "@codometer/output";

/** Everything a tree configures, plus whatever answered for its root. */
export interface ConfiguredTree {
  described: ConfiguredDirectory[];
  /**
   * Why the walk root did not resolve; `undefined` when it did.
   *
   * Carried, not thrown: the walk continues, but the run still fails.
   */
  rootError: string | undefined;
}

/** Which tree to describe, and which configuration answers for its root. */
export interface DescribeConfigurationsArguments {
  /**
   * Configuration file answering for the walk root. Required: nothing is
   * searched for.
   */
  configurationPath: string;
  /** Directory the walk starts from, absolute. */
  workingDirectory: string;
}

/** Every configuration file a walk found, plus whatever the walk root said. */
export interface DiscoveredConfigurationFiles {
  /** Configuration file paths, relative to the walk root, in walk order. */
  files: string[];
  /** Why nothing answered for the walk root, and `undefined` when it did. */
  rootError: string | undefined;
}

/** Exclusions a configuration walk uses, which may be defaults. */
export interface WalkExclusions {
  /** Why the walk root's configuration could not be read, if it could not. */
  error: string | undefined;
  exclude: string[];
  excludeFrom: string[];
}
