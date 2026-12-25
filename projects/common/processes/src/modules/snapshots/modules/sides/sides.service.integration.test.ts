import { existsSync, realpathSync, writeFileSync } from "node:fs";
import path from "node:path";
import { setImmediate } from "node:timers/promises";

import { afterEach, describe, expect, it, vi } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
// The package's surface, which callers name these from.
import { SidesFailedError } from "../../../../index";
import { ExecutionService } from "../../../execution/execution.service";

import { SidesService } from "./sides.service";

import type {
  Command,
  ExecutionResult,
} from "../../../execution/execution.types";
import type { Branch, Snapshot } from "../../snapshots.types";

/** A Node script run with the arguments. */
const node = (script: string, ...args: string[]): Command => [
  process.execPath,
  "-e",
  script,
  ...args,
];

/** Waits, for ten seconds at most, until the file named `awaited` exists. */
const AWAIT_FILE = `
  const fs = require("node:fs");
  const awaitFile = (file) => {
    const end = Date.now() + 10_000;
    while (!fs.existsSync(file)) {
      if (Date.now() > end) process.exit(9);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
    }
  };
`;

/** The service, with a real `ExecutionService`. */
async function build(): Promise<{
  execution: ExecutionService;
  instance: SidesService;
}> {
  const { instance, module } = await buildTestingModule(SidesService, {
    providers: [ExecutionService],
  });

  return { execution: module.get(ExecutionService), instance };
}

/** A branch whose checkout and snapshots are real folders. */
function createBranch(): Branch {
  const folder = (name: string): string =>
    realpathSync(createTemporaryDirectory(name, TEMPORARY_ROOT));

  return {
    after: { directory: folder("sides-after"), paths: [] },
    before: { directory: folder("sides-before"), paths: [] },
    files: [],
    renames: new Map(),
    root: folder("sides-root"),
  };
}

describe(SidesService, () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("runs both sides at once", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();
    const marker = (side: Snapshot): string =>
      path.join(branch.root, side === branch.before ? "before" : "after");

    // Each side ends only once the other has started.
    await expect(
      instance.run({
        branch,
        command: (side) =>
          node(
            `${AWAIT_FILE}
            fs.writeFileSync(process.argv[1], "");
            awaitFile(process.argv[2]);`,
            marker(side),
            marker(side === branch.before ? branch.after : branch.before),
          ),
      }),
    ).resolves.toMatchObject({ after: { status: 0 }, before: { status: 0 } });
  });

  it("runs both commands in the folder asked for instead", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();
    const { after, before } = await instance.run({
      branch,
      command: () => node("process.stdout.write(process.cwd())"),
      directory: branch.after.directory,
    });

    expect(before.stdout).toBe(branch.after.directory);
    expect(after.stdout).toBe(branch.after.directory);
  });

  it("starts nothing for a side with no command", async () => {
    expect.hasAssertions();

    const { execution, instance } = await build();
    const branch = createBranch();
    const started = vi.spyOn(execution, "executeAsync");
    const environment = vi.fn<() => NodeJS.ProcessEnv>(() => ({}));
    const { after, before } = await instance.run({
      branch,
      command: (side) => (side === branch.before ? undefined : node("")),
      environment,
    });

    expect(before).toStrictEqual({
      status: 0,
      stderr: "",
      stdout: "",
      timedOut: false,
    });
    expect(after.status).toBe(0);
    expect(started).toHaveBeenCalledTimes(1);
    expect(environment).toHaveBeenCalledExactlyOnceWith(branch.after);
  });

  it("returns each side's result, run in the checkout", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const service: SidesService = instance;
    const branch = createBranch();

    const { after, before } = await service.run({
      branch,
      command: (side) =>
        node(
          "process.stdout.write(`${process.cwd()} ${process.argv[1]}`)",
          side.directory,
        ),
    });

    expect(before.stdout).toBe(`${branch.root} ${branch.before.directory}`);
    expect(after.stdout).toBe(`${branch.root} ${branch.after.directory}`);
  });

  it("adds each side's own variables to this process's environment", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();
    vi.stubEnv("SIDES_INHERITED", "inherited");

    const { after, before } = await instance.run({
      branch,
      command: () =>
        node(
          "process.stdout.write(`${process.env.SIDES_INHERITED} ${process.env.SIDES_OWN}`)",
        ),
      environment: (side) => ({ SIDES_OWN: side.directory }),
    });

    expect(before.stdout).toBe(`inherited ${branch.before.directory}`);
    expect(after.stdout).toBe(`inherited ${branch.after.directory}`);
  });

  it.each(["before", "after"] as const)(
    "names the %s side when it fails, with its status and stderr",
    async (failing) => {
      expect.hasAssertions();

      const { instance } = await build();
      const branch = createBranch();

      const run = instance.run({
        branch,
        command: (side) =>
          side === branch[failing]
            ? node("process.stderr.write('broken'); process.exit(3)")
            : node(""),
      });

      await expect(run).rejects.toThrow(SidesFailedError);
      await expect(run).rejects.toMatchObject({
        message: `❌ ${failing} exited 3\nbroken`,
        name: "SidesFailedError",
      });
    },
  );

  it("reports a failed side's standard output when its standard error is empty", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();

    await expect(
      instance.run({
        branch,
        command: (side) =>
          side === branch.before
            ? node("process.stdout.write('logged'); process.exit(4)")
            : node(""),
      }),
    ).rejects.toMatchObject({ message: "❌ before exited 4\nlogged" });
  });

  it("reports both sides when both fail", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();

    await expect(
      instance.run({
        branch,
        command: (side) =>
          node(
            "process.stderr.write(process.argv[1]); process.exit(2)",
            side === branch.before ? "first" : "second",
          ),
      }),
    ).rejects.toThrow("❌ before exited 2\nfirst\n❌ after exited 2\nsecond");
  });

  it("reports a command that does not exist", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();

    await expect(
      instance.run({
        branch,
        command: (side) =>
          side === branch.before ? ["no-such-command"] : node(""),
      }),
    ).rejects.toThrow("❌ before exited 1: spawn no-such-command ENOENT");
  });

  it("reports a side that is killed", async () => {
    expect.hasAssertions();

    const { instance } = await build();
    const branch = createBranch();

    await expect(
      instance.run({
        branch,
        command: (side) =>
          side === branch.after
            ? node("process.kill(process.pid, 'SIGKILL')")
            : node(""),
      }),
    ).rejects.toThrow(
      "❌ the side after was killed by SIGKILL: it probably ran out of memory",
    );
  });

  it("rejects only once the other side has ended", async () => {
    expect.hasAssertions();

    const { execution, instance } = await build();
    const execute = execution.executeAsync.bind(execution);
    const started: Promise<ExecutionResult>[] = [];
    vi.spyOn(execution, "executeAsync").mockImplementation(async (...args) => {
      const result = execute(...args);
      started.push(result);

      return result;
    });
    const branch = createBranch();
    const release = path.join(branch.root, "release");
    const finished = path.join(branch.root, "finished");
    const settled = vi.fn<() => void>();

    const run = instance.run({
      branch,
      command: (side) =>
        side === branch.before
          ? node("process.exit(1)")
          : node(
              `${AWAIT_FILE}
              awaitFile(process.argv[1]);
              fs.writeFileSync(process.argv[2], "");`,
              release,
              finished,
            ),
    });
    void run.catch(settled);
    await started[0];
    // Lets any rejection the failed side alone would cause arrive.
    await setImmediate();

    expect(settled).not.toHaveBeenCalled();

    writeFileSync(release, "");

    await expect(run).rejects.toThrow("❌ before exited 1");
    expect(existsSync(finished)).toBe(true);
  });

  it("starts neither side when a callback throws", async () => {
    expect.hasAssertions();

    const { execution, instance } = await build();
    const executed = vi.spyOn(execution, "executeAsync");
    const branch = createBranch();

    await expect(
      instance.run({
        branch,
        command: () => node(""),
        environment: (side) => {
          if (side === branch.after) {
            throw new Error("no environment");
          }

          return {};
        },
      }),
    ).rejects.toThrow("no environment");
    expect(executed).not.toHaveBeenCalled();
  });
});
