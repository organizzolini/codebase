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

/** An open port forward to a project's cluster database. */
export interface PostgresqlPortForward {
  /**
   * Stops the forward, resolving once it has exited. Closing a forward that
   * is already closed does nothing.
   */
  readonly close: () => Promise<void>;

  /** The cluster database, reached over the forward's local port. */
  readonly connection: PostgresUriConnection;
}

/** What `PostgresqlPortForwardService.open` is given. */
export interface PostgresqlPortForwardOptions {
  /** Which of the project's cluster databases to forward to. */
  readonly environment: PostgresqlClusterEnvironment;

  /** The project whose `<project>-postgres` Secret holds the role. */
  readonly project: string;
}
