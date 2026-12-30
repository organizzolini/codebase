import { beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import measureExecutor from "./executor";

import type { RunSpies } from "../../../testing/run-spies";
import type { MeasureExecutorContext } from "../../modules/measure-task/measure-task.types";
import type * as Testing from "@codebase/testing";
import type { CapturedOutput } from "@codebase/testing";

vi.mock("node:child_process", async (importOriginal) => {
  const { mockChildProcess } =
    await vi.importActual<typeof Testing>("@codebase/testing");

  return mockChildProcess(await importOriginal());
});

const OPTIONS = { projectConfigurationPath: "coinagerie.config.ts" };

/** A context for the named project, which the workspace knows as `a` and `bad-b`. */
function contextFor(projectName: string | undefined): MeasureExecutorContext {
  return {
    projectName,
    projectsConfigurations: {
      projects: {
        a: { root: "packages/a" },
        "bad-b": { root: "packages/bad-b" },
        "crash-c": { root: "packages/crash-c" },
      },
    },
    root: "/workspace",
  };
}

describe(measureExecutor, () => {
  let output: CapturedOutput;
  let spies: RunSpies;

  beforeEach(() => {
    vi.clearAllMocks();
    output = captureOutput();
    spies = spyOnRun();
  });

  it("passes a project the run passes, asking it about that project alone", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("a")),
    ).resolves.toStrictEqual({ success: true });
    expect(spies.measureDirectories).toHaveBeenCalledExactlyOnceWith({
      directories: ["packages/a"],
      mode: "check",
      projectConfigurationPath: "coinagerie.config.ts",
      workspaceRoot: "/workspace",
    });
  });

  it("starts no process, and closes the context it opened", async () => {
    expect.hasAssertions();

    const childProcess = await import("node:child_process");

    await measureExecutor(OPTIONS, contextFor("a"));

    expect(childProcess.spawn).not.toHaveBeenCalled();
    expect(spies.opened()).toBe(1);
    expect(spies.closed()).toBe(1);
  });

  it("fails a project the run fails, and prints its report", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("bad-b")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("missing: argv");
  });

  it("fails a project whose run threw, closing the context all the same", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor("crash-c")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("something broke");
    expect(spies.closed()).toBe(1);
  });

  it("fails a project whose run rejected with no error, naming what it rejected with", async () => {
    expect.hasAssertions();

    spies.measureDirectories.mockRejectedValueOnce("plain failure");

    await expect(
      measureExecutor(OPTIONS, contextFor("a")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("plain failure");
  });

  it("writes when asked to", async () => {
    expect.hasAssertions();

    await measureExecutor({ ...OPTIONS, write: true }, contextFor("a"));

    expect(output.stdout()).toContain("wrote");
  });

  it("refuses the removed command option", async () => {
    expect.hasAssertions();

    const legacy = { ...OPTIONS, command: "coinagerie" };

    await expect(measureExecutor(legacy, contextFor("a"))).rejects.toThrow(
      'The "command" option was removed in 0.1.0: @coinagerie/nx now runs coinagerie in-process.',
    );
    expect(spies.measureDirectories).not.toHaveBeenCalled();
    expect(spies.closed()).toBe(1);
  });

  it("refuses to run with no project", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, contextFor(undefined)),
    ).rejects.toThrow("must be run against a project");
  });

  it("refuses a project the workspace does not know", async () => {
    expect.hasAssertions();

    await expect(measureExecutor(OPTIONS, contextFor("zzz"))).rejects.toThrow(
      "Unknown project: zzz",
    );
  });
});
