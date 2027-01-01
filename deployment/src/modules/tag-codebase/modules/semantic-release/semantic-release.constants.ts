import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Where the release configuration lives, from the repository root. */
export const RELEASE_CONFIGURATION_PATH =
  "configuration/repository/release.config.cjs";

/** Points git at `cwd` wherever it would use the GitHub repository. */
export const localRepositoryEnvironment = (
  cwd: string,
  repositoryUrl: string,
): Record<string, string> => ({
  GIT_CONFIG_COUNT: "1",
  GIT_CONFIG_KEY_0: `url.${cwd}.insteadOf`,
  GIT_CONFIG_VALUE_0: repositoryUrl,
});

/** One plugin entry: a name, or a name with its options. */
export const pluginSchema = z.union([
  z.string(),
  z.tuple([z.string(), z.unknown()]),
]);

/** An aggregate failure: the failures it gathers, one per failed step. */
export const aggregateFailureSchema = z.object({
  errors: z.array(z.unknown()),
});

/** The parts of the release configuration this module relies on. */
export const releaseConfigurationSchema = z.looseObject({
  branches: z.array(z.string()),
  plugins: z.array(pluginSchema),
  repositoryUrl: z.string(),
});
