import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** An error standing for several, one per address of a host. */
export const POSTGRES_NORMALIZATION_ERRORS_SCHEMA = z.object({
  errors: z.array(z.unknown()),
});

/** A project's migrations, from its own folder. */
export const POSTGRES_NORMALIZATION_MIGRATIONS_GLOB = "migrations/*.ts";

/** Log: a project's run has no rows to test. */
export const POSTGRES_NORMALIZATION_NO_ROWS_MESSAGE =
  "⏭️ Reading no rows, so findings stay suspected: --project needs --environment or --seed-command to have some\n";
