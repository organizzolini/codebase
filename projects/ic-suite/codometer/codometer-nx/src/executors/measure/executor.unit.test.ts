import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import measureExecutor from "./executor";

import type { RunSpies } from "../../../testing/run-spies";
import type { MeasureExecutorContext } from "../../modules/measure-task/measure-task.types";
import type * as Testing from "@codebase/testing";
import type { CapturedOutput } from "@codebase/testing";
import type * as ChildProcessModule from "node:child_process";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal<typeof ChildProcessModule>());
});

const OPTIONS = {
  check: "limits",
  config: "codometer.config.ts",
  outputJson: true,
};
/** Options as an older registration left them, still naming the command. */
const LEGACY_OPTIONS = { ...OPTIONS, command: "codometer" };
const ROOT = "/workspace";

/** The parts of the executor schema this test reads. */
interface ExecutorSchema {
  readonly additionalProperties: boolean;
  readonly properties: Readonly<Record<string, { readonly type: string }>>;
  readonly required: readonly string[];
}

describe(measureExecutor, () => {
  let output: CapturedOutput;
  let spies: RunSpies;

  /** A context for the named project, which the workspace knows by the names below. */
  function contextFor(projectName: string | undefined): MeasureExecutorContext {
    return {
      projectName,
      projectsConfigurations: {
        projects: {
          a: { root: "packages/a" },
          "bad-b": { root: "packages/bad-b" },
          "crash-c": { root: "packages/crash-c" },
          "refused-d": { root: "packages/refused-d" },
        },
      },
      root: ROOT,
    };
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    output = captureOutput();
    spies = spyOnRun();
    await Promise.resolve();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("passes a project the run passes, from the project's own directory", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("a")),
    ).resolves.toStrictEqual({ success: true });

    const directory = path.join(ROOT, "packages/a");

    expect(spies.measure).toHaveBeenCalledExactlyOnceWith(
      {
        check: "limits",
        config: path.join(directory, "codometer.config.ts"),
        outputJson: true,
        outputMarkdown: undefined,
      },
      directory,
    );
  });

  it("calls the run in this process and never starts one", async () => {
    expect.hasAssertions();

    await measureExecutor(OPTIONS, contextFor("a"));

    expect(spawn).not.toHaveBeenCalled();
  });

  it("fails a project the run fails, and prints why", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("bad-b")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("limit breached");
  });

  it("fails a project the run refuses, and prints the reason", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("refused-d")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("no such configuration");
  });

  it("fails a project whose run throws, and prints the error", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("crash-c")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("something broke");
  });

  it.each([
    ["passes", "a"],
    ["fails", "bad-b"],
    ["throws", "crash-c"],
  ])("closes the context it opened once when the run %s", async (_name, id) => {
    expect.hasAssertions();

    await measureExecutor(OPTIONS, contextFor(id));

    expect(spies.opened()).toBe(1);
    expect(spies.closed()).toBe(1);
  });

  it("refuses the removed command option, and closes its context", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(LEGACY_OPTIONS, contextFor("a")),
    ).rejects.toThrow(
      'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
    );
    expect(spies.measure).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  it("refuses to run with no project", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor(undefined)),
    ).rejects.toThrow("must be run against a project");
    expect(spies.measure).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  it("refuses a project the workspace does not know", async () => {
    expect.hasAssertions();

    await expect(measureExecutor(OPTIONS, contextFor("zzz"))).rejects.toThrow(
      "Unknown project: zzz",
    );
    expect(spies.measure).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  describe("the measure executor's schema", () => {
    const schema = JSON.parse(
      readFileSync(path.join(import.meta.dirname, "schema.json"), "utf8"),
    ) as ExecutorSchema;

    it("still declares the removed command, so Nx hands it to the refusal", async () => {
      expect.hasAssertions();

      // Undeclared, `additionalProperties: false` would fail it with Nx's own message.
      expect(schema.additionalProperties).toBe(false);
      expect(schema.properties["command"]?.type).toBe("string");
      expect(schema.required).not.toContain("command");

      const options = { command: "codometer", config: "c.ts" };
      const context: MeasureExecutorContext = {
        projectName: "a",
        projectsConfigurations: { projects: { a: { root: "a" } } },
        root: "/w",
      };

      await expect(measureExecutor(options, context)).rejects.toThrow(
        'The "command" option was removed in 0.1.0: @codometer/nx now runs codometer in-process.',
      );
    });
  });
});
