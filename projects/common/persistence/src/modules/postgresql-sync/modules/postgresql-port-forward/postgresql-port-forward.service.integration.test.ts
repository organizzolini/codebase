import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, onTestFinished } from "vitest";

import {
  createTemporaryDirectory,
  overrideEnvironment,
} from "@codebase/testing";

import { PostgresPortForwardError } from "./postgresql-port-forward.constants";
import { PostgresqlPortForwardService } from "./postgresql-port-forward.service";

/**
 * A `kubectl` that answers `get secret` with a role and, for `port-forward`,
 * records its pid and arguments, prints what the real one prints, and stays
 * alive until killed. `FAKE_KUBECTL_MODE` makes either step fail.
 */
const FAKE_KUBECTL = `#!/bin/sh
if [ "$1" = "get" ]; then
  if [ "$FAKE_KUBECTL_MODE" = "no-secret" ]; then
    echo 'Error from server (NotFound): secrets "fixture-postgres" not found' >&2
    exit 1
  fi
  printf '{"data":{"username":"%s","password":"%s"}}' \\
    "$(printf fixture_username | base64)" "$(printf hunter2-secret | base64)"
  exit 0
fi
echo "$$" > "$FAKE_KUBECTL_DIRECTORY/forward.pid"
echo "$@" > "$FAKE_KUBECTL_DIRECTORY/forward.args"
if [ "$FAKE_KUBECTL_MODE" = "forward-fails" ]; then
  echo 'error: unable to forward port' >&2
  exit 1
fi
for argument in "$@"; do
  case "$argument" in *:5432) port="\${argument%%:*}" ;; esac
done
echo "Forwarding from 127.0.0.1:$port -> 5432"
exec sleep 300
`;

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
  it("opens the cluster database over a local port", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl();

    const forward = await new PostgresqlPortForwardService().open({
      environment: "staging",
      project: "fixture",
    });
    onTestFinished(forward.close);

    expect(forward.connection).toStrictEqual({
      database: "fixture_staging",
      host: "127.0.0.1",
      password: "hunter2-secret",
      port: forward.connection.port,
      username: "fixture_username",
    });
    expect(forward.connection.port).toBeGreaterThan(0);
    expect(fs.readFileSync(path.join(directory, "forward.args"), "utf8")).toBe(
      `port-forward --namespace organizzolini svc/postgres-rw ${String(forward.connection.port)}:5432 --address 127.0.0.1\n`,
    );
  });

  it("keeps the forward running until it is closed", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl();

    const forward = await new PostgresqlPortForwardService().open({
      environment: "production",
      project: "fixture",
    });

    expect(isRunning(forwardPid(directory))).toBe(true);

    await forward.close();

    expect(isRunning(forwardPid(directory))).toBe(false);
  });

  it("closes a forward that is already closed without failing", async () => {
    expect.hasAssertions();

    useFakeKubectl();
    const forward = await new PostgresqlPortForwardService().open({
      environment: "production",
      project: "fixture",
    });

    await forward.close();

    await expect(forward.close()).resolves.toBeUndefined();
  });

  it("names the Secret it could not read and starts no forward", async () => {
    expect.hasAssertions();

    const directory = useFakeKubectl("no-secret");

    await expect(
      new PostgresqlPortForwardService().open({
        environment: "production",
        project: "fixture",
      }),
    ).rejects.toThrow(/fixture-postgres.*not found/su);

    expect(fs.existsSync(path.join(directory, "forward.pid"))).toBe(false);
  });

  it("reports why a forward that exits before it is ready failed", async () => {
    expect.hasAssertions();

    useFakeKubectl("forward-fails");

    await expect(
      new PostgresqlPortForwardService().open({
        environment: "production",
        project: "fixture",
      }),
    ).rejects.toThrow(PostgresPortForwardError);
  });
});
