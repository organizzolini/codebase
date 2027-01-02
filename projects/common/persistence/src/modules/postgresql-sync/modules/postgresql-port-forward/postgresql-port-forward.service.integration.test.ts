import fs from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, onTestFinished, vi } from "vitest";

import {
  createTemporaryDirectory,
  mockProcessExit,
  overrideEnvironment,
} from "@codebase/testing";

import { PostgresPortForwardError } from "./postgresql-port-forward.constants";
import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

import type { LoggerService } from "@codebase/observability";

// FAKE_KUBECTL_MODE makes the secret read or the forward fail.
/** A fake `kubectl` answering secrets and forwards. */
const FAKE_KUBECTL = `#!/bin/sh
if [ "$1" = "get" ]; then
  echo "$3" >> "$FAKE_KUBECTL_DIRECTORY/secrets.read"
  if [ "$FAKE_KUBECTL_MODE" = "reader-only" ] && [ "$3" != "fixture-postgres-reader" ]; then
    echo "Error from server (Forbidden): secrets \\"$3\\" is forbidden" >&2
    exit 1
  fi
  if [ "$FAKE_KUBECTL_MODE" = "slow-secret" ]; then
    echo "$$" > "$FAKE_KUBECTL_DIRECTORY/forward.pid"
    exec sleep 300
  fi
  if [ "$FAKE_KUBECTL_MODE" = "no-secret" ]; then
    echo 'Error from server (NotFound): secrets "fixture-postgres" not found' >&2
    exit 1
  fi
  if [ "$FAKE_KUBECTL_MODE" = "bad-secret" ]; then
    printf '{"data":{}}'
    exit 0
  fi
  printf '{"data":{"username":"%s","password":"%s"}}' \\
    "$(printf '%s_username' "\${3%-postgres}" | base64)" "$(printf hunter2-secret | base64)"
  exit 0
fi
echo "$$" > "$FAKE_KUBECTL_DIRECTORY/forward.pid"
if [ "$FAKE_KUBECTL_MODE" = "never-ready" ]; then
  exec sleep 300
fi
echo "$@" > "$FAKE_KUBECTL_DIRECTORY/forward.args"
if [ "$FAKE_KUBECTL_MODE" = "forward-fails" ]; then
  echo 'error: unable to forward port' >&2
  exit 1
fi
for argument in "$@"; do
  case "$argument" in *:5432) port="\${argument%%:*}" ;; esac
done
if [ "$FAKE_KUBECTL_MODE" = "noisy" ]; then
  echo "Handling connection"
  sleep 0.3
fi
echo "Forwarding from 127.0.0.1:$port -> 5432"
if [ "$FAKE_KUBECTL_MODE" = "lost" ]; then
  echo 'error: lost connection to pod' >&2
  exit 1
fi
exec sleep 300
`;

/** The options of a sync that only writes to the cluster. */
const writeAccess = { access: ["write"], project: "fixture" } as const;

/** The pid the fake `kubectl port-forward` wrote. */
function forwardPid(directory: string): number {
  return Number(fs.readFileSync(path.join(directory, "forward.pid"), "utf8"));
}

/** Whether a process with `pid` is still running. */
function isRunning(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** The Secrets the fake `kubectl` was asked for, in order. */
function secretsRead(directory: string): string[] {
  return fs
    .readFileSync(path.join(directory, "secrets.read"), "utf8")
    .trim()
    .split("\n");
}

/** Puts the fake `kubectl` first on PATH and returns its working directory. */
function useFakeKubectl(mode = "ok"): string {
  const directory = createTemporaryDirectory("port-forward");
  const executable = path.join(directory, "kubectl");
  fs.writeFileSync(executable, FAKE_KUBECTL, { mode: 0o755 });
  overrideEnvironment({
    FAKE_KUBECTL_DIRECTORY: directory,
    FAKE_KUBECTL_MODE: mode,
    PATH: `${directory}${path.delimiter}${process.env["PATH"] ?? ""}`,
  });
  return directory;
}

describe(PostgresqlPortForwardService, () => {
  it("opens one forward that reaches each of the project's cluster databases", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl();

    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);
    onTestFinished(forward.close);
    const staging = forward.connect("staging", "write");

    expect(staging).toStrictEqual({
      database: "fixture_staging",
      host: "127.0.0.1",
      password: "hunter2-secret",
      port: staging.port,
      sslMode: "disable",
      username: "fixture_username",
    });
    expect(forward.connect("production", "write")).toStrictEqual({
      ...staging,
      database: "fixture_production",
    });
    expect(staging.port).toBeGreaterThan(0);
    expect(fs.readFileSync(path.join(directory, "forward.args"), "utf8")).toBe(
      `port-forward --namespace organizzolini svc/postgres-rw ${String(staging.port)}:5432 --address 127.0.0.1\n`,
    );
  });

  it.each([
    ["read", ["read"], ["fixture-postgres-reader"]],
    ["write", ["write"], ["fixture-postgres"]],
    [
      "both",
      ["read", "write"],
      ["fixture-postgres-reader", "fixture-postgres"],
    ],
  ] as const)(
    "reads only the Secrets of the access it is given: %s",
    async (_name, access, secrets) => {
      expect.hasAssertions();

      const directory = useFakeKubectl();

      const forward = await new PostgresqlPortForwardService(
        createMock<LoggerService>(),
      ).open({
        access,
        project: "fixture",
      });
      onTestFinished(forward.close);

      expect(secretsRead(directory)).toStrictEqual(secrets);
    },
  );

  it("connects each access with its own role", async () => {
    expect.hasAssertions();

    useFakeKubectl();

    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open({
      access: ["read", "write"],
      project: "fixture",
    });
    onTestFinished(forward.close);

    expect(forward.connect("staging", "read").username).toBe(
      "fixture-postgres-reader_username",
    );
    expect(forward.connect("production", "write").username).toBe(
      "fixture_username",
    );
  });

  it("refuses to connect with an access it was not opened for", async () => {
    expect.hasAssertions();

    useFakeKubectl();

    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open({
      access: ["read"],
      project: "fixture",
    });
    onTestFinished(forward.close);

    expect(() => forward.connect("production", "write")).toThrow(
      PostgresPortForwardError,
    );
  });

  it("stops before the forward when only the reader's Secret can be read", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl("reader-only");

    const failure = new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open({
      access: ["read", "write"],
      project: "fixture",
    });

    await expect(failure).rejects.toThrow(/fixture-postgres.*forbidden/su);
    await expect(failure).rejects.not.toThrow(/hunter2-secret/u);
    expect(fs.existsSync(path.join(directory, "forward.pid"))).toBe(false);
  });

  it("keeps the forward running until it is closed", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl();

    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);

    expect(isRunning(forwardPid(directory))).toBe(true);

    await forward.close();

    expect(isRunning(forwardPid(directory))).toBe(false);
  });

  it("logs kubectl's reason when the forward stops before it is closed", async () => {
    expect.hasAssertions();

    useFakeKubectl("lost");
    const logger = createMock<LoggerService>();
    const forward = await new PostgresqlPortForwardService(logger).open(
      writeAccess,
    );
    onTestFinished(forward.close);

    await vi.waitFor(() => {
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "🔌 Lost the forward to the cluster: error: lost connection to pod",
      );
    });
  });

  it("logs nothing when the forward is closed", async () => {
    expect.hasAssertions();

    useFakeKubectl();
    const logger = createMock<LoggerService>();
    const forward = await new PostgresqlPortForwardService(logger).open(
      writeAccess,
    );

    await forward.close();

    expect(logger.error).not.toHaveBeenCalled();
  });

  it("closes a forward that is already closed without failing", async () => {
    expect.hasAssertions();

    useFakeKubectl();
    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);

    await forward.close();

    await expect(forward.close()).resolves.toBeUndefined();
  });

  it("names the Secret it could not read and starts no forward", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl("no-secret");

    await expect(
      new PostgresqlPortForwardService(createMock<LoggerService>()).open(
        writeAccess,
      ),
    ).rejects.toThrow(/fixture-postgres.*not found/su);

    expect(fs.existsSync(path.join(directory, "forward.pid"))).toBe(false);
  });

  it("reports why a forward that exits before it is ready failed", async () => {
    expect.hasAssertions();

    useFakeKubectl("forward-fails");

    await expect(
      new PostgresqlPortForwardService(createMock<LoggerService>()).open(
        writeAccess,
      ),
    ).rejects.toThrow(PostgresPortForwardError);
  });

  it("opens a forward whose first output is not the ready line", async () => {
    expect.hasAssertions();

    useFakeKubectl("noisy");

    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);
    onTestFinished(forward.close);

    expect(forward.connect("production", "write").port).toBeGreaterThan(0);
  });

  it("refuses a Secret that holds no username and password", async () => {
    expect.hasAssertions();

    useFakeKubectl("bad-secret");

    await expect(
      new PostgresqlPortForwardService(createMock<LoggerService>()).open(
        writeAccess,
      ),
    ).rejects.toThrow(/fixture-postgres.*no username and password/su);
  });

  it("reports kubectl's own error when it is not installed", async () => {
    expect.hasAssertions();

    overrideEnvironment({
      PATH: createTemporaryDirectory("no-kubectl"),
    });

    await expect(
      new PostgresqlPortForwardService(createMock<LoggerService>()).open(
        writeAccess,
      ),
    ).rejects.toThrow(/Could not read the fixture-postgres Secret.*ENOENT/su);
  });

  it("stops the forward and exits 130 when the process receives SIGINT", async () => {
    expect.hasAssertions();

    mockProcessExit();
    const directory = useFakeKubectl();
    const before = process.listeners("SIGINT");
    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);
    onTestFinished(forward.close);
    const handler = process
      .listeners("SIGINT")
      .find((listener) => !before.includes(listener));

    expect(handler).toBeDefined();
    expect(() => handler?.("SIGINT")).toThrow("process.exit:130");

    await vi.waitFor(() => {
      expect(isRunning(forwardPid(directory))).toBe(false);
    });
  });

  it("stops the forward and exits 143 when the process receives SIGTERM", async () => {
    expect.hasAssertions();

    mockProcessExit();
    const directory = useFakeKubectl();
    const before = process.listeners("SIGTERM");
    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);
    onTestFinished(forward.close);
    const handler = process
      .listeners("SIGTERM")
      .find((listener) => !before.includes(listener));

    expect(handler).toBeDefined();
    expect(() => handler?.("SIGTERM")).toThrow("process.exit:143");

    await vi.waitFor(() => {
      expect(isRunning(forwardPid(directory))).toBe(false);
    });
  });

  it.each(["never-ready", "slow-secret"])(
    "leaves no kubectl behind when told to stop before it is ready: %s",
    async (mode) => {
      expect.hasAssertions();

      mockProcessExit();
      const directory = useFakeKubectl(mode);
      const before = process.listeners("SIGTERM");
      // Caught at once, so that no rejection goes unhandled meanwhile.
      const failure = new PostgresqlPortForwardService(
        createMock<LoggerService>(),
      )
        .open(writeAccess)
        .catch((error: unknown) => error);
      await vi.waitFor(() => {
        expect(forwardPid(directory)).toBeGreaterThan(0);
      });
      const handlers = process
        .listeners("SIGTERM")
        .filter((listener) => !before.includes(listener));

      expect(handlers).toHaveLength(1);
      expect(() => handlers[0]?.("SIGTERM")).toThrow("process.exit:143");

      await expect(failure).resolves.toBeInstanceOf(PostgresPortForwardError);

      expect(isRunning(forwardPid(directory))).toBe(false);
      expect(process.listeners("SIGTERM")).toStrictEqual(before);
    },
  );

  it("stops listening for signals once it is closed", async () => {
    expect.hasAssertions();

    useFakeKubectl();
    const before = process.listeners("SIGTERM");
    const forward = await new PostgresqlPortForwardService(
      createMock<LoggerService>(),
    ).open(writeAccess);

    await forward.close();

    expect(process.listeners("SIGTERM")).toStrictEqual(before);
  });
});
