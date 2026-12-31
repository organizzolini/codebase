import path from "node:path";

import { ChangesService, RunService } from "@codometer/core";
import { createMock } from "@golevelup/ts-vitest";
import { createOverrides } from "nx/src/utils/command-line-utils";
import { combineOptionsForExecutor } from "nx/src/utils/params";
import {
  afterEach,
  assert,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { captureOutput } from "@codebase/testing";

import compareExecutor from "./executor";
import schema from "./schema.json" with { type: "json" };

import type { CompareExecutorOptions } from "../../modules/compare-task/compare-task.types";
import type { CapturedOutput } from "@codebase/testing";
import type { CodometerChangeReport } from "@codometer/interface";

const ROOT = "/workspace";
const CONTEXT = { nxJsonConfiguration: {}, root: ROOT };
const OPTIONS = { config: "tools/codometer.config.ts" };

/** Whether Nx's combined options are the executor's, which names its configuration. */
function isCompareOptions(value: unknown): value is CompareExecutorOptions {
  return typeof value === "object" && value !== null && "config" in value;
}

describe(compareExecutor, () => {
  const report = createMock<CodometerChangeReport>({ failures: [] });
  let output: CapturedOutput;

  beforeEach(() => {
    output = captureOutput();
    vi.spyOn(ChangesService.prototype, "report").mockResolvedValue({
      report,
      types: [],
    });
    vi.spyOn(RunService.prototype, "emitChanges").mockResolvedValue();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("compares the whole repository from the workspace root, and emits the report", async () => {
    expect.hasAssertions();

    const options = { ...OPTIONS, base: "main", output: "report.md" };

    await expect(compareExecutor(options, CONTEXT)).resolves.toStrictEqual({
      success: true,
    });
    expect(ChangesService.prototype.report).toHaveBeenCalledExactlyOnceWith({
      base: "main",
      baselineDirectory: undefined,
      configurationPath: path.join(ROOT, "tools/codometer.config.ts"),
      head: undefined,
      project: undefined,
      workingDirectory: ROOT,
    });
    expect(RunService.prototype.emitChanges).toHaveBeenCalledExactlyOnceWith(
      options,
      report,
      [],
    );
  });

  it.each([
    { expected: "develop", options: {}, title: "the workspace's own" },
    {
      expected: "release",
      options: { base: "release" },
      title: "the one named",
    },
  ])("compares with $title base", async ({ expected, options }) => {
    expect.hasAssertions();

    await compareExecutor(
      { ...OPTIONS, ...options },
      { ...CONTEXT, nxJsonConfiguration: { defaultBase: "develop" } },
    );

    expect(ChangesService.prototype.report).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ base: expected }) as object,
    );
  });

  it("reports only the project it is inferred on", async () => {
    expect.hasAssertions();

    await compareExecutor(
      { ...OPTIONS, projectDirectory: "packages/a" },
      CONTEXT,
    );

    expect(ChangesService.prototype.report).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ project: "packages/a" }) as object,
    );
  });

  it.each([
    [{ base: "" }, "--base needs a ref."],
    [{ maximumCharacters: "0" }, "--maximum-characters takes"],
  ] satisfies [Partial<CompareExecutorOptions>, string][])(
    "fails on %o, saying why",
    async (flags, reason) => {
      expect.hasAssertions();

      await expect(
        compareExecutor({ ...OPTIONS, ...flags }, CONTEXT),
      ).resolves.toStrictEqual({ success: false });
      expect(output.stdout()).toContain(reason);
      expect(ChangesService.prototype.report).not.toHaveBeenCalled();
    },
  );

  it.each([new Error("No base."), "No base."])(
    "fails when the comparison does: %s",
    async (thrown) => {
      expect.hasAssertions();
      vi.mocked(ChangesService.prototype.report).mockRejectedValue(thrown);

      await expect(compareExecutor(OPTIONS, CONTEXT)).resolves.toStrictEqual({
        success: false,
      });
      expect(output.stdout()).toContain("No base.");
    },
  );

  it("takes the numbers Nx makes of all-digit flags, through its schema", async () => {
    expect.hasAssertions();

    // Nx's own handling of `nx run <project>:codometer-compare <flags>`.
    const overrides = createOverrides([
      "--maximumCharacters=2000",
      "--base=1234567",
      "--head=0012345",
    ]);
    const options: unknown = combineOptionsForExecutor(
      overrides,
      "",
      { executor: "@codometer/nx:compare", options: { ...OPTIONS } },
      schema,
      "alpha",
      "",
    );

    assert(isCompareOptions(options));
    await expect(compareExecutor(options, CONTEXT)).resolves.toStrictEqual({
      success: true,
    });
    expect(ChangesService.prototype.report).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ base: "1234567", head: "0012345" }) as object,
    );
    expect(RunService.prototype.emitChanges).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ maximumCharacters: "2000" }) as object,
      report,
      [],
    );
  });

  it("declares these options and no others", () => {
    expect(Object.keys(schema.properties).toSorted()).toStrictEqual([
      "base",
      "baseline",
      "baselineUrl",
      "config",
      "head",
      "markdown",
      "maximumCharacters",
      "output",
      "projectDirectory",
      "pullRequestUrl",
    ]);
    expect(schema.additionalProperties).toBe(false);
  });
});
