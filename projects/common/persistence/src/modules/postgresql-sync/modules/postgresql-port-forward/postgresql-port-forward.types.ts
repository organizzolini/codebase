// 🏷️ Types

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";

/** One of the databases a project keeps in the cluster. */
export type PostgresqlClusterEnvironment = "production" | "staging";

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

  /** The project's database for `environment`, over the forward's local port. */
  readonly connect: (
    environment: PostgresqlClusterEnvironment,
  ) => PostgresUriConnection;
}

/** What `PostgresqlPortForwardService.open` is given. */
export interface PostgresqlPortForwardOptions {
  /** The project whose `<project>-postgres` Secret holds the role. */
  readonly project: string;
}
