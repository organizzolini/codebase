import { execFile, spawn } from "node:child_process";
import net from "node:net";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { POSTGRES_STOP_SIGNALS } from "../../../postgresql-utilities/postgresql-utilities.constants";

import {
  accessNotOpenedMessage,
  forwardExitedMessage,
  forwardLostMessage,
  forwardTimeoutMessage,
  POSTGRES_CLUSTER_NAMESPACE,
  POSTGRES_CLUSTER_PORT,
  POSTGRES_CLUSTER_SERVICE,
  POSTGRES_FORWARD_ADDRESS,
  POSTGRES_FORWARD_READY_PATTERN,
  POSTGRES_FORWARD_READY_TIMEOUT_MILLISECONDS,
  POSTGRES_ROLE_SECRET_SCHEMA,
  PostgresPortForwardError,
  secretUnreadableMessage,
} from "./postgresql-port-forward.constants";

import type {
  PostgresqlClusterAccess,
  PostgresqlClusterRole,
  PostgresqlForwardOutcome,
  PostgresqlPortForward,
  PostgresqlPortForwardOptions,
} from "./postgresql-port-forward.types";
import type { ChildProcess } from "node:child_process";

/**
 * Reaches a project's database in the cluster through `kubectl port-forward`:
 * reads each role its access needs from a Secret, forwards a free local
 * port to the cluster's Postgres, and stops the forward when the work is done,
 * whether it finished, failed, or the process exits.
 */
@Injectable()
export class PostgresqlPortForwardService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(PostgresqlPortForwardService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What `kubectl` printed before it closed, else its exit code. */
  private closedDetail(code: null | number, stderr: string): string {
    return stderr.trim() || `exit code ${String(code)}`;
  }

  /** A local port nothing is listening on. */
  private async freePort(): Promise<number> {
    const server = net.createServer();
    await new Promise<void>((resolve) => {
      server.listen(0, POSTGRES_FORWARD_ADDRESS, resolve);
    });
    const address = server.address();
    await new Promise<void>((resolve) => {
      server.close(() => {
        resolve();
      });
    });

    if (address === null || typeof address === "string") {
      throw new PostgresPortForwardError("Could not find a free local port");
    }
    return address.port;
  }

  /** Stops `child` when the process exits or is told to stop; returns the undo. */
  private guard(child: ChildProcess): () => void {
    const killOnExit = (): void => {
      child.kill();
    };
    process.once("exit", killOnExit);
    const listeners = POSTGRES_STOP_SIGNALS.map(([signal, code]) => {
      const listener = (): void => {
        child.kill();
        process.exit(code);
      };
      process.on(signal, listener);
      return [signal, listener] as const;
    });

    return () => {
      process.removeListener("exit", killOnExit);
      for (const [signal, listener] of listeners) {
        process.removeListener(signal, listener);
      }
    };
  }

  /**
   * The role in `secret`.
   * @throws PostgresPortForwardError when `kubectl` cannot read it.
   */
  private async readRole(secret: string): Promise<PostgresqlClusterRole> {
    const { error, stderr, stdout } = await new Promise<{
      error: Error | null;
      stderr: string;
      stdout: string;
    }>((resolve) => {
      const child = execFile(
        "kubectl",
        [
          "get",
          "secret",
          secret,
          "--namespace",
          POSTGRES_CLUSTER_NAMESPACE,
          "--output",
          "json",
        ],
        (failure, output, errorOutput) => {
          release();
          resolve({ error: failure, stderr: errorOutput, stdout: output });
        },
      );
      const release = this.guard(child);
    });
    if (error !== null) {
      throw new PostgresPortForwardError(
        secretUnreadableMessage(
          secret,
          stderr.trim() === "" ? error.message : stderr.trim(),
        ),
      );
    }

    try {
      const { data } = POSTGRES_ROLE_SECRET_SCHEMA.parse(JSON.parse(stdout));
      return {
        password: Buffer.from(data.password, "base64").toString("utf8"),
        username: Buffer.from(data.username, "base64").toString("utf8"),
      };
    } catch {
      throw new PostgresPortForwardError(
        secretUnreadableMessage(secret, "it holds no username and password"),
      );
    }
  }

  /**
   * Starts the forward, resolving its stop once ready; logs why if it ends early.
   * @throws PostgresPortForwardError when it exits, errors, or times out.
   */
  private async start(port: number): Promise<() => Promise<void>> {
    const child = spawn(
      "kubectl",
      [
        "port-forward",
        "--namespace",
        POSTGRES_CLUSTER_NAMESPACE,
        POSTGRES_CLUSTER_SERVICE,
        `${String(port)}:${String(POSTGRES_CLUSTER_PORT)}`,
        "--address",
        POSTGRES_FORWARD_ADDRESS,
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );
    // From the start, since a signal can come before it is ready.
    const release = this.guard(child);
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString();
    });

    const outcome = await new Promise<PostgresqlForwardOutcome>((resolve) => {
      const timer = setTimeout(() => {
        resolve({ kind: "timeout" });
      }, POSTGRES_FORWARD_READY_TIMEOUT_MILLISECONDS);
      child.stdout.on("data", (chunk: Buffer) => {
        if (POSTGRES_FORWARD_READY_PATTERN.test(chunk.toString())) {
          clearTimeout(timer);
          resolve({ kind: "ready" });
        }
      });
      child.once("error", (error) => {
        clearTimeout(timer);
        resolve({ detail: error.message, kind: "error" });
      });
      child.once("close", (code) => {
        clearTimeout(timer);
        resolve({ code, kind: "closed" });
      });
    });

    if (outcome.kind !== "ready") {
      release();
      child.kill();
      throw new PostgresPortForwardError(
        this.forwardFailureMessage(outcome, stderr),
      );
    }
    child.once("close", (code) => {
      // Stopping it with a signal leaves no exit code.
      if (code === null) return;
      this.logger.error(forwardLostMessage(this.closedDetail(code, stderr)));
    });
    return async () => {
      release();
      await this.stop(child);
    };
  }

  /** Stops `child`, resolving once it has exited. */
  private async stop(child: ChildProcess): Promise<void> {
    if (child.exitCode !== null || child.signalCode !== null) return;
    await new Promise<void>((resolve) => {
      child.once("close", () => {
        resolve();
      });
      child.kill("SIGTERM");
    });
  }

  // 🌎 Public Methods

  /** Message: why the forward never became ready. */
  forwardFailureMessage(
    outcome: Exclude<PostgresqlForwardOutcome, { kind: "ready" }>,
    stderr: string,
  ): string {
    if (outcome.kind === "timeout") {
      return forwardTimeoutMessage(
        POSTGRES_FORWARD_READY_TIMEOUT_MILLISECONDS / 1000,
      );
    }
    if (outcome.kind === "error") return forwardExitedMessage(outcome.detail);
    return forwardExitedMessage(this.closedDetail(outcome.code, stderr));
  }

  /**
   * Opens a forward to the cluster's Postgres, which the caller closes; it
   * also stops at process exit.
   * @throws PostgresPortForwardError.
   */
  async open({
    access,
    project,
  }: PostgresqlPortForwardOptions): Promise<PostgresqlPortForward> {
    const secrets = {
      read: `${project}-postgres-reader`,
      write: `${project}-postgres`,
    };
    const roles = new Map<PostgresqlClusterAccess, PostgresqlClusterRole>();
    for (const kind of access) {
      roles.set(kind, await this.readRole(secrets[kind]));
    }
    const port = await this.freePort();
    const close = await this.start(port);

    return {
      close,
      connect: (environment, kind) => {
        const role = roles.get(kind);
        if (role === undefined) {
          throw new PostgresPortForwardError(accessNotOpenedMessage(kind));
        }
        return {
          ...role,
          database: `${project}_${environment}`,
          host: POSTGRES_FORWARD_ADDRESS,
          port,
          // Postgres resets a closing TLS connection, which ends the whole
          // forward. kubectl already encrypts it.
          sslMode: "disable",
        };
      },
    };
  }
}
