import { projectDefaults } from "../../../../configuration/ic-suite/callidescope.config.js";

/**
 * What database is held to, re-measured when it became a command line as
 * well as a package, and set at what was measured.
 *
 * Twelve deep: `QuerySqlPaginationService.compilePage`, which other packages
 * call, compiles its sorting, then each sort term, the place of its values,
 * the condition of a value, and which records of a link table hold it.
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
    maximumCallableDepth: 12,
  },
};
