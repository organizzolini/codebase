import { NO_DIRECTORIES } from "../measure/measure.constants";

import type { CompareCommandOptions } from "./compare.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Refuses what would compare something other than what was asked. */
export const refuseRequest = (args: {
  options: CompareCommandOptions;
  passedParameters: readonly string[];
}): void => {
  const [unexpected] = args.passedParameters;

  if (unexpected !== undefined) {
    throw new Error(
      `compare takes no arguments, so ${unexpected} is refused. Name the ref with --base.`,
    );
  }

  // `-d ""` splits to no names, which would compare every project.
  if (args.options.directories?.length === 0) {
    throw new Error(NO_DIRECTORIES);
  }
};
