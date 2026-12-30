import { spawn } from "node:child_process";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { spyOnRun } from "../../../testing/run-spies";

import measureExecutor from "./executor";

import type { RunSpies } from "../../../testing/run-spies";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";
import type * as ChildProcessModule from "node:child_process";

vi.mock("../../modules/gate/gate-transpiler.utilities", () => ({
  registerTranspiler: (): (() => void) => vi.fn<() => void>(),
}));

vi.mock("node:child_process", async (importOriginal) => ({
  ...(await importOriginal<typeof ChildProcessModule>()),
  spawn: vi.fn<typeof spawn>(),
}));

/** The registered configuration every case judges against. */
const OPTIONS = { configuration: "codependix.config.ts" };

/**
 * An executor context for one project, or none. Built literally, since `createMock` would
 * fabricate a `projectName` Nx might omit.
 */
function buildContext(projectName?: string, cache = false): ExecutorContext {
  return {
    cwd: "/workspace",
    isVerbose: false,
    nxJsonConfiguration: {},
    projectGraph: {
      dependencies: {},
      nodes:
        projectName === undefined
          ? {}
          : {
              [projectName]: {
                data: {
                  root: projectName,
                  targets: { "codependix-measure": { cache } },
                },
                name: projectName,
                type: "lib",
              },
            },
    },
    projectsConfigurations: { projects: {}, version: 2 },
    root: "/workspace",
    ...(projectName === undefined
      ? {}
      : { projectName, targetName: "codependix-measure" }),
  };
}

describe(measureExecutor, () => {
  let output: CapturedOutput;
  let run: RunSpies;

  beforeEach(() => {
    output = captureOutput();
    run = spyOnRun();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("runs codependix-core's run in this process, never spawning a command line", async () => {
    expect.hasAssertions();

    await measureExecutor(OPTIONS, buildContext("alpha"));

    expect(run.measureWorkspace).toHaveBeenCalledExactlyOnceWith(
      {
        check: "boundaries",
        config: path.resolve("/workspace", "codependix.config.ts"),
        dependencies: true,
        directory: "/workspace",
        projects: "alpha",
        tags: undefined,
      },
      "/workspace",
    );
    expect(spawn).not.toHaveBeenCalled();
  });

  it("judges the named projects and tags, narrowed when dependencies is false", async () => {
    expect.hasAssertions();

    await measureExecutor(
      {
        ...OPTIONS,
        dependencies: false,
        projects: ["beta, gamma"],
        tags: ["type:package"],
      },
      buildContext("alpha"),
    );

    expect(run.measureWorkspace).toHaveBeenCalledWith(
      expect.objectContaining({
        dependencies: false,
        projects: "beta,gamma",
        tags: "type:package",
      }),
      "/workspace",
    );
  });

  it("passes the task when the run found nothing to fail", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, buildContext("alpha")),
    ).resolves.toStrictEqual({ success: true });
  });

  it("fails the task, printing the finding, when a violation is charged to it", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, buildContext("bad-alpha")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("a-is-a-leaf");
  });

  it("fails the task, saying why, when the run throws", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(OPTIONS, buildContext("crash-alpha")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("something broke");
  });

  it("closes the run's context once, after a passing run and after a failing one", async () => {
    expect.hasAssertions();

    await measureExecutor(OPTIONS, buildContext("alpha"));
    await measureExecutor(OPTIONS, buildContext("bad-alpha"));

    expect(run.opened()).toBe(2);
    expect(run.closed()).toBe(2);
  });

  it("refuses a cached target that judges another project, closing nothing it never opened", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor(
        { ...OPTIONS, projects: ["beta"] },
        buildContext("alpha", true),
      ),
    ).rejects.toThrow("cache: false");
    expect(run.measureWorkspace).not.toHaveBeenCalled();
    expect(run.closed()).toBe(run.opened());
  });

  it("runs against no project when Nx names none but the options do", async () => {
    expect.hasAssertions();

    await measureExecutor(
      { ...OPTIONS, tags: ["type:package"] },
      buildContext(),
    );

    expect(run.measureWorkspace).toHaveBeenCalledWith(
      expect.objectContaining({ projects: undefined, tags: "type:package" }),
      "/workspace",
    );
  });

  it("writes the project's graphs for a `write`, passing what it wrote", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor({ ...OPTIONS, write: true }, buildContext("alpha", true)),
    ).resolves.toStrictEqual({ success: true });
    expect(run.measureWorkspace).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ projects: "alpha", write: true }),
      "/workspace",
    );
  });

  it("fails a `write` that could not write an export", async () => {
    expect.hasAssertions();

    await expect(
      measureExecutor({ ...OPTIONS, write: true }, buildContext("bad-alpha")),
    ).resolves.toStrictEqual({ success: false });
    expect(output.stdout()).toContain("bad-alpha: no anchor");
  });
});
