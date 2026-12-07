import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  buildStackFrame,
  buildTracedCallGraphResult,
} from "../../../testing/mocks";

import { ReportFindingsService } from "./report-findings.service";

import type { ReportFindingsArguments } from "./report-findings.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

/** A run mode with every gate off; tests opt into one gate. */
const CLEAN_MODE: ReportFindingsArguments["mode"] = {
  checksBreadth: false,
  checksComponentBreadth: false,
  checksComponentDepth: false,
  checksDepth: false,
  checksDomBreadth: false,
  checksDomDepth: false,
  checksReports: false,
  writes: false,
};

describe(ReportFindingsService, () => {
  let exitCode: ReturnType<typeof captureExitCode>;
  let logger: BuiltTestingModule<unknown>["logger"];
  let service: ReportFindingsService;

  beforeAll(async () => {
    const built = await buildTestingModule(ReportFindingsService);

    service = built.instance;
    logger = built.logger;
  });

  // The service holds no state of its own, so one instance serves the suite;
  // what each test needs fresh is the logger's record and the exit code.
  beforeEach(() => {
    logger.error.mockClear();
    exitCode = captureExitCode();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportFindingsService);

    expect(instance).toBeInstanceOf(ReportFindingsService);
  });

  it("leaves the exit code alone when nothing was found", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult(),
      stalePaths: [],
    });

    expect(exitCode()).toBeUndefined();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("fails and names a stack that is too deep when depth is checked", () => {
    service.reportFindings({
      mode: { ...CLEAN_MODE, checksDepth: true },
      result: buildTracedCallGraphResult({
        deepStacks: [
          {
            depth: 4,
            entryPointKind: "declared",
            frames: [buildStackFrame({ displayName: "Example.run" })],
            isLowerBound: false,
            limit: 3,
            metric: "depth",
            value: 4,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found call stacks too deep",
      undefined,
      { count: 1, deepest: 4, entryPoints: ["Example.run"] },
    );
  });

  it("names a stack that is too deep without failing when depth is not checked", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult({
        deepStacks: [
          {
            depth: 4,
            entryPointKind: "declared",
            frames: [buildStackFrame({ displayName: "Example.run" })],
            isLowerBound: false,
            limit: 3,
            metric: "depth",
            value: 4,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found call stacks too deep",
      undefined,
      { count: 1, deepest: 4, entryPoints: ["Example.run"] },
    );
  });

  it("fails and names a callable that calls too much when breadth is checked", () => {
    service.reportFindings({
      mode: { ...CLEAN_MODE, checksBreadth: true },
      result: buildTracedCallGraphResult({
        wideCallables: [
          {
            breadth: 5,
            callees: [],
            displayName: "Example.run",
            id: "packages/example/src/example.ts#0",
            isLowerBound: false,
            limit: 3,
            location: {
              column: 1,
              filePath: "packages/example/src/example.ts",
              line: 1,
            },
            metric: "breadth",
            signature: undefined,
            value: 5,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found callables calling too much directly",
      undefined,
      { callables: ["Example.run"], count: 1, widest: 5 },
    );
  });

  it("names a wide callable without failing when breadth is not checked", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult({
        wideCallables: [
          {
            breadth: 5,
            callees: [],
            displayName: "Example.run",
            id: "packages/example/src/example.ts#0",
            isLowerBound: false,
            limit: 3,
            location: {
              column: 1,
              filePath: "packages/example/src/example.ts",
              line: 1,
            },
            metric: "breadth",
            signature: undefined,
            value: 5,
          },
        ],
      }),
      stalePaths: [],
    });

    // Named as well as not fatal: a run that does not gate on breadth still
    // reports what it found, which is the half of "names a wide callable" an
    // exit code cannot show.
    expect(exitCode()).toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found callables calling too much directly",
      undefined,
      { callables: ["Example.run"], count: 1, widest: 5 },
    );
  });

  it("fails and names an addressed React result when its metric is checked", () => {
    service.reportFindings({
      mode: { ...CLEAN_MODE, checksComponentDepth: true },
      result: buildTracedCallGraphResult({
        reactResults: [
          {
            frames: [
              {
                kind: "component",
                location: {
                  column: 1,
                  filePath: "packages/example/src/root.tsx",
                  line: 4,
                },
                tagName: "Child",
              },
            ],
            isLowerBound: false,
            limit: 1,
            metric: "component-depth",
            projectName: "example",
            rootId: "packages/example/src/root.tsx#0",
            value: 2,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found React results past their limits",
      undefined,
      {
        count: 1,
        findings: [
          {
            limit: 1,
            metric: "component-depth",
            rootId: "packages/example/src/root.tsx#0",
            value: 2,
          },
        ],
      },
    );
  });

  it("reports unresolved vendor output without failing a DOM gate", () => {
    service.reportFindings({
      mode: { ...CLEAN_MODE, checksDomDepth: true },
      result: buildTracedCallGraphResult({
        reactResults: [
          {
            frames: [],
            isLowerBound: true,
            isUnresolved: true,
            limit: 10,
            metric: "dom-depth",
            projectName: "example",
            rootId: "src/app.tsx#0",
            value: 0,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBeUndefined();
    expect(logger.error).not.toHaveBeenCalledWith(
      "🔬 Found React results past their limits",
      expect.anything(),
      expect.anything(),
    );
  });

  it.each([
    ["component-breadth", "checksComponentBreadth"],
    ["dom-breadth", "checksDomBreadth"],
    ["dom-depth", "checksDomDepth"],
  ] as const)(
    "fails on an addressed %s finding when that metric is checked",
    (metric, check) => {
      service.reportFindings({
        mode: { ...CLEAN_MODE, [check]: true },
        result: buildTracedCallGraphResult({
          reactResults: [
            {
              frames: [],
              isLowerBound: false,
              limit: 1,
              metric,
              projectName: "example",
              rootId: "packages/example/src/root.tsx#0",
              value: 2,
            },
          ],
        }),
        stalePaths: [],
      });

      expect(exitCode()).toBe(1);
      expect(logger.error).toHaveBeenCalledWith(
        "🔬 Found React results past their limits",
        undefined,
        {
          count: 1,
          findings: [
            {
              limit: 1,
              metric,
              rootId: "packages/example/src/root.tsx#0",
              value: 2,
            },
          ],
        },
      );
    },
  );

  it("reports an addressed React result without failing when its metric is unchecked", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult({
        reactResults: [
          {
            frames: [],
            isLowerBound: false,
            limit: 1,
            metric: "component-depth",
            projectName: "example",
            rootId: "packages/example/src/root.tsx#0",
            value: 2,
          },
        ],
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBeUndefined();
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found React results past their limits",
      undefined,
      {
        count: 1,
        findings: [
          {
            limit: 1,
            metric: "component-depth",
            rootId: "packages/example/src/root.tsx#0",
            value: 2,
          },
        ],
      },
    );
  });

  it("fails on a stale report regardless of what is checked", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult(),
      stalePaths: ["report.json"],
    });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found stale reports",
      undefined,
      {
        paths: ["report.json"],
      },
    );
  });

  it("fails a trace that collected no callables at all", () => {
    service.reportFindings({
      mode: CLEAN_MODE,
      result: buildTracedCallGraphResult({
        summary: {
          callableCount: 0,
          cyclicComponentCount: 0,
          edgeCount: 0,
          entryPointCount: 0,
          fileCount: 0,
          maximumDepth: 0,
          projectCount: 2,
          unresolvedCallCount: 0,
        },
      }),
      stalePaths: [],
    });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith("🔬 Traced nothing", undefined, {
      projectCount: 2,
    });
  });
});
