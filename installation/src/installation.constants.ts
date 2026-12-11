import { z } from "zod";

import { LoggerService } from "@codebase/observability";

import type { CommandFactory } from "nest-commander";

// 🔐 Private Constants

// 🔑 Public Constants

/** Builds the options for `CommandFactory.run`, creating the logger when called. */
export const createCommandFactoryOptions = (): Readonly<
  Extract<Parameters<typeof CommandFactory.run>[1], { bufferLogs?: boolean }>
> => {
  LoggerService.logToStandardError();
  const logger = new LoggerService();
  logger.setContext("CommandFactory");

  return {
    bufferLogs: true,
    logger,
    // nest-commander's default `serviceErrorHandler` only writes the error to
    // stderr, leaving the process to exit `0` on a thrown command error. Set
    // a non-zero exit code explicitly so CI and the pre-commit hook can fail.
    serviceErrorHandler: (error: Error) => {
      logger.error(error.message, error.stack);
      process.exitCode = 1;
    },
  };
};

/** Each is optional, since each command decides which it needs. */
export const environmentSchema = z.object({
  /** Set by most CI providers; `installed-skills` words its remediation for a cloud agent. */
  CI: z.string().optional(),
  /** Set by GitHub Actions; read the same way as `CI`. */
  GITHUB_ACTIONS: z.string().optional(),
  /** The file GitHub Actions reads step outputs from; `upgrade-dependencies` writes there. */
  GITHUB_OUTPUT: z.string().optional(),
  /**
   * The file GitHub Actions reads extra `PATH` entries from. The `tools`
   * command adds the directory it installs into; unset, as it is on a
   * developer's machine, it adds nothing.
   */
  GITHUB_PATH: z.string().optional(),
  /** The run's id, which the upgrade pull request links to. */
  GITHUB_RUN_ID: z.string().optional(),
  /** Set to anything to make `installed-skills write` restore present skills too. */
  SKILLS_INSTALL_FORCE: z.string().optional(),
  /** Set to anything to make `installed-skills write` leave skills alone. */
  SKIP_SKILLS_INSTALL: z.string().optional(),
  /**
   * The bearer token the `shared-nx-cache` command accepts, and the one Nx itself
   * sends. Unset, a built-in token is used, since the server is local.
   */
  NX_SELF_HOSTED_REMOTE_CACHE_ACCESS_TOKEN: z.string().optional(),
});
