import type { LoggerService } from "@codebase/observability";
import type { RunRejection } from "@conformetry/core";

// 🔐 Private Constants

// 🔑 Public Constants

/** Writes a listing to standard output, or reports why there is none. */
export const reportListing = (
  logger: LoggerService,
  listing: string | { rejection: RunRejection },
): void => {
  if (typeof listing === "string") console.info(listing);
  else reportRejection(logger, listing.rejection);
};

/** Logs why a run was refused, and fails the command. */
export const reportRejection = (
  logger: LoggerService,
  rejection: RunRejection,
): void => {
  logger.error(
    rejection.kind === "command-line"
      ? "🚫 Rejected the command line"
      : "🚫 Rejected the configuration",
    undefined,
    { reason: rejection.reasons.join(" ") },
  );
  process.exitCode = 1;
};

/** The `--config` flag's name, as refusals print it. */
export const CONFIGURATION_FLAG_SURFACE = "the --config flag";
