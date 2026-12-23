// 🏷️ Types

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";

/** `read` uses the shared read-only login; `write` the project's own role. */
export type PostgresqlClusterAccess = "read" | "write";

/** One of the databases a project keeps in the cluster. */
export type PostgresqlClusterEnvironment = "production" | "staging";

/** A login, as a role's Secret holds it. */
export type PostgresqlClusterRole = Pick<
  PostgresUriConnection,
  "password" | "username"
>;

/** How waiting for a forward to be ready ended. */
export type PostgresqlForwardOutcome =
  | { readonly code: null | number; readonly kind: "closed" }
  | { readonly detail: string; readonly kind: "error" }
  | { readonly kind: "ready" }
  | { readonly kind: "timeout" };

/** An open port forward to the cluster's Postgres. */
export interface PostgresqlPortForward {
  /** Stops the forward; closing one already closed does nothing. */
  readonly close: () => Promise<void>;

  /** The project's database for `environment`, as the role of `access`. */
  readonly connect: (
    environment: PostgresqlClusterEnvironment,
    access: PostgresqlClusterAccess,
  ) => PostgresUriConnection;
}

/** What `PostgresqlPortForwardService.open` is given. */
export interface PostgresqlPortForwardOptions {
  /** What to connect for; only these Secrets are read. */
  readonly access: readonly PostgresqlClusterAccess[];

  /** The project whose databases are reached. */
  readonly project: string;
}
