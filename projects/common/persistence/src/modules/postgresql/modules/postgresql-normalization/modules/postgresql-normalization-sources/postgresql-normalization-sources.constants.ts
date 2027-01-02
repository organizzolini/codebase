import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** An error standing for several, one per address of a host. */
export const POSTGRES_NORMALIZATION_ERRORS_SCHEMA = z.object({
  errors: z.array(z.unknown()),
});

/** Extensions created before the migrations run, which may use them. */
export const POSTGRES_NORMALIZATION_EXTENSIONS: readonly string[] = ["vector"];

/** A project's migrations, from its own folder. */
export const POSTGRES_NORMALIZATION_MIGRATIONS_GLOB = "migrations/*.ts";

/** Log: a project's run has no rows to test. */
export const POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE =
  "⏭️ Testing no rows: a project has some with --environment or --seed-command\n";
