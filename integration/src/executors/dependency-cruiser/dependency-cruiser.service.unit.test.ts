import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { DependencyCruiserService } from "./dependency-cruiser.service";

const CONFIGURATION = "configuration/tool.config";

const service = new DependencyCruiserService(
  new NxExecutorService(new ExecutionService()),
);

/** The command line over two projects, for one purpose. */
function commandFor(purpose: "fix" | "judge" | "report"): readonly string[] {
  return service.buildCommand({
    options: { configuration: CONFIGURATION },
    purpose,
    roots: ["projects/a", "projects/b"],
    workspaceRoot: "/workspace",
  });
}

describe(DependencyCruiserService, () => {
  it("names each project's src directory, and asks for JSON only to judge", () => {
    const command = [
      "/workspace/node_modules/.bin/depcruise",
      "projects/a/src",
      "projects/b/src",
      "--config",
      CONFIGURATION,
    ];

    expect(commandFor("report")).toStrictEqual(command);
    expect(commandFor("judge")).toStrictEqual([
      ...command,
      "--output-type",
      "json",
    ]);
  });

  it("never fixes", () => {
    expect(service.fixes()).toBe(false);
  });

  describe("chargedRoots", () => {
    const roots = ["projects/a", "projects/b", "projects/a/nested"];

    /** The projects charged for errors in the given files, and for warnings in others. */
    function charged(
      files: string[],
      warnings: string[] = [],
    ): ReadonlySet<string> | undefined {
      const entries = [
        ...files.map((file) => entry(file, "error")),
        ...warnings.map((file) => entry(file, "warn")),
      ];

      return service.chargedRoots(
        { stdout: JSON.stringify({ summary: { violations: entries } }) },
        roots,
      );
    }

    /** One finding of a report. */
    function entry(file: string, severity: string): object {
      return { from: file, rule: { name: "no-circular", severity } };
    }

    it("charges the deepest project that holds each file", () => {
      expect(
        charged(["projects/a/nested/x.ts", "./projects/b/y.ts"]),
      ).toStrictEqual(new Set(["projects/a/nested", "projects/b"]));
    });

    it("ignores warnings", () => {
      expect(charged([], ["projects/a/x.ts", "outside.ts"])).toStrictEqual(
        new Set(),
      );
    });

    it("cannot say when an error sits outside every project", () => {
      expect(charged(["projects/a/x.ts", "projects/ab/x.ts"])).toBeUndefined();
    });

    it("reads an empty report as no findings", () => {
      expect(charged([])).toStrictEqual(new Set());
    });

    it.each([
      ["text that is not JSON", "not json"],
      ["a list", "[]"],
      ["a report with no summary", "{}"],
      ["a summary that is a list", '{"summary":[]}'],
      [
        "a violation that is not an object",
        '{"summary":{"violations":[null]}}',
      ],
      [
        "a violation with no rule",
        '{"summary":{"violations":[{"from":"a.ts","rule":null}]}}',
      ],
      ["a violation with no file", '{"summary":{"violations":[{"from":123}]}}'],
    ])("refuses %s rather than reading it as clean", (_name, stdout) => {
      expect(service.chargedRoots({ stdout }, roots)).toBeUndefined();
    });
  });
});
