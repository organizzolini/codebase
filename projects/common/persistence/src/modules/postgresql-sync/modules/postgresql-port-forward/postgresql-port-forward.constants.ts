// ♟️ Constants

import { z } from "zod";

import type {
  PostgresqlClusterEnvironment,
  PostgresqlForwardOutcome,
} from "./postgresql-port-forward.types";

/** The databases each project keeps in the cluster: `<project>_<environment>`. */
export const POSTGRES_CLUSTER_ENVIRONMENTS = [
  "production",
  "staging",
] as const satisfies readonly PostgresqlClusterEnvironment[];

/** The namespace of the shared Postgres cluster and of every project's role Secret. */
export const POSTGRES_CLUSTER_NAMESPACE = "organizzolini";

/** The port the cluster's Postgres listens on. */
export const POSTGRES_CLUSTER_PORT = 5432;

/** The direct service, not the pooler: a transfer holds transactions open. */
export const POSTGRES_CLUSTER_SERVICE = "svc/postgres-rw";

/** Where the forward listens, so nothing but this machine can reach it. */
export const POSTGRES_FORWARD_ADDRESS = "127.0.0.1";

/** What `kubectl port-forward` prints once the local port accepts connections. */
export const POSTGRES_FORWARD_READY_PATTERN = /^Forwarding from /mu;

/** How long to wait for the forward to be ready. */
export const POSTGRES_FORWARD_READY_TIMEOUT_MILLISECONDS = 15_000;

/** The `kubectl get secret --output json` fields the role is read from. */
export const POSTGRES_ROLE_SECRET_SCHEMA = z.object({
  data: z.object({ password: z.base64(), username: z.base64() }),
});

/**
 * The cluster could not be reached: the role's Secret could not be read, or
 * the port forward did not become ready. Its message carries `kubectl`'s own
 * error text and never a password.
 */
export class PostgresPortForwardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresPortForwardError.name;
  }
}

/** Message: `kubectl` exited or could not start before the forward was ready. */
export const forwardExitedMessage = (detail: string): string =>
  `kubectl port-forward stopped before it was ready: ${detail}`;

/** Message: the forward was not ready in time. */
export const forwardTimeoutMessage = (seconds: number): string =>
  `kubectl port-forward was not ready after ${String(seconds)} seconds: check that your kubeconfig points at the cluster`;

/** Message: the role's Secret could not be read, or was not a role. */
export const secretUnreadableMessage = (
  secret: string,
  detail: string,
): string => `Could not read the ${secret} Secret with kubectl: ${detail}`;

/** Message: why a forward that is not ready never was, from how the wait ended. */
export const forwardFailureMessage = (
  outcome: Exclude<PostgresqlForwardOutcome, { kind: "ready" }>,
  stderr: string,
): string => {
  if (outcome.kind === "timeout") {
    return forwardTimeoutMessage(
      POSTGRES_FORWARD_READY_TIMEOUT_MILLISECONDS / 1000,
    );
  }
  if (outcome.kind === "error") return forwardExitedMessage(outcome.detail);
  return forwardExitedMessage(
    stderr.trim() === "" ? `exit code ${String(outcome.code)}` : stderr.trim(),
  );
};
