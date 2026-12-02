// ♟️ Constants

import { postgresEnvironmentSchema } from "@codebase/persistence";

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "affirmancy-db".replace(/-db$/u, "");

// The Postgres connection variables, spread into the environment schema of each
// application that connects to this database.
export const DATABASE_ENVIRONMENT_SHAPE = postgresEnvironmentSchema({
  project: "affirmancy",
});
