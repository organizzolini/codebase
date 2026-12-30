import { findModeConflict } from "@coinagerie/core";
import { ConfigurationPathRequiredError } from "@coinagerie/interface";

import type { MeasureCommandOptions } from "./measure.types";

// 🔐 Private Constants

/** The flags that only a run in the working directory reads. */
const WORKING_DIRECTORY_FLAGS = [
  ["config", "--config"],
  ["description", "--description"],
  ["excludePaths", "--exclude-paths"],
  ["format", "--format"],
  ["include", "--include"],
  ["outputJson", "--output-json"],
  ["outputMarkdown", "--output-markdown"],
] as const;

// 🔑 Public Constants

/** Why directories cannot be run, or `undefined` when they can. */
export const findDirectoriesRefusal = (
  directories: readonly string[],
  options: MeasureCommandOptions,
): string | undefined => {
  if (options.projectConfigurationPath === undefined) {
    return new ConfigurationPathRequiredError("--project-configuration-path")
      .message;
  }

  if (directories.length === 0) {
    return "--project-configuration-path is for the directories measured, and none is named";
  }

  const mixed = WORKING_DIRECTORY_FLAGS.find(
    ([key]) => options[key] !== undefined,
  );

  if (mixed !== undefined) {
    return `${mixed[1]} is for the working directory, so it cannot be combined with directories`;
  }

  return findModeConflict(options);
};
