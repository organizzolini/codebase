import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What database is held to, re-measured when it became a command line as
 * well as a package, and set at what was measured.
 *
 * Seven deep: `PostgresqlImportCommand.run` lists a dump through
 * `PostgresqlUtilitiesService.run`, which awaits
 * `ExecutionService.executeAsync` and raises a `PostgresClientError` when the
 * result is not a success. The frames below that call run inside Node, which
 * the trace does not follow. `PostgresqlExportCommand.run` reaches six down the
 * same path.
 *
 * Seven direct callees at the widest, where `PostgresqlExportCommand.plan` and
 * `PostgresqlImportCommand.plan` tie: each checks every option, parses the URI,
 * guards the file, qualifies the tables, and masks the URI, so nothing
 * runs against a half-specified command line.
 *
 * Measured by a run scoped to this project and its dependency closure, and
 * set **at** those numbers, so each is a starting point to ratchet down
 * from.
 *
 * @see configuration/ic-suite/callidescope.config.ts — `projectDefaults`, spread below
 * for everything this file does not override
 */
export default {
  ...projectDefaults,
  limits: {
    maximumCallableBreadth: 7,
    maximumCallableDepth: 7,
  },
};
