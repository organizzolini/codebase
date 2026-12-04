import { beforeEach, describe, expect, it, vi } from "vitest";

import spellCheckExecutor from "./executor";

import type { SpellCheckExecutorContext } from "./spell-check.types";
import type { Command, ExecutionResult } from "@codebase/processes";

/** What the tests have a process print: the rest of a result goes unread. */
type Printed = Pick<
  ExecutionResult,
  "failure" | "status" | "stderr" | "stdout"
>;

const executeAsync = vi.fn<(command: Command) => Promise<Printed>>();

vi.mock("@codebase/processes", () => ({
  ExecutionService: class {
    public executeAsync = executeAsync;
  },
  stderrOf: ({
    failure,
    stderr,
  }: {
    failure?: { message: string };
    stderr: string;
  }): string => `${stderr}${failure?.message ?? ""}`,
}));

const OPTIONS = { configuration: "configuration/lint/cspell.config.yaml" };

const CONTEXT: SpellCheckExecutorContext = {
  projectGraph: { nodes: { a: { data: { root: "projects/a" } } } },
  projectName: "a",
  root: "/workspace",
};

describe(spellCheckExecutor, () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(process.stdout, "write").mockReturnValue(true);
  });

  it("runs cspell over the target's own root and passes when it exits zero", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({ status: 0, stderr: "", stdout: "" });

    await expect(spellCheckExecutor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
      success: true,
    });
    expect(executeAsync.mock.lastCall?.[0][0]).toBe(
      "/workspace/node_modules/.bin/cspell",
    );
    expect(executeAsync.mock.lastCall?.[0].slice(1)).toContain(
      "projects/a/**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs,json,jsonc,json5,css,scss,html,yaml,yml,md,mdx,py,ipynb,sql}",
    );
  });

  it("fails, and prints what cspell printed, when it exits non-zero", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({
      status: 1,
      stderr: "",
      stdout: "projects/a/x.ts:1:1 - Unknown word (zzz)",
    });

    await expect(spellCheckExecutor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
      success: false,
    });
    expect(process.stdout.write).toHaveBeenCalledWith(
      "projects/a/x.ts:1:1 - Unknown word (zzz)",
    );
  });

  it("fails, and prints why cspell never ran, when it is not installed", async () => {
    expect.hasAssertions();

    executeAsync.mockResolvedValue({
      failure: { code: "ENOENT", message: "spawn cspell ENOENT" },
      status: 1,
      stderr: "",
      stdout: "",
    });

    await expect(spellCheckExecutor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
      success: false,
    });
    expect(process.stdout.write).toHaveBeenCalledWith("spawn cspell ENOENT");
  });

  it("refuses a project the graph does not know", async () => {
    expect.hasAssertions();

    await expect(
      spellCheckExecutor(OPTIONS, { ...CONTEXT, projectName: "missing" }),
    ).rejects.toThrow("no project named missing");
  });

  it("refuses a run against no project", async () => {
    expect.hasAssertions();

    await expect(
      spellCheckExecutor(OPTIONS, { ...CONTEXT, projectName: undefined }),
    ).rejects.toThrow("must be run against a project");
  });
});
