import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxlintService } from "./oxlint.service";

const CONFIGURATION = "configuration/tool.config";

const service = new OxlintService(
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

describe(OxlintService, () => {
  it("names the ignore file, and asks for JSON only to judge", () => {
    const command = [
      "/workspace/node_modules/.bin/oxlint",
      "--config",
      CONFIGURATION,
      "--ignore-path",
      "/workspace/configuration/lint/.oxlintignore",
    ];
    const roots = ["projects/a", "projects/b"];

    expect(commandFor("report")).toStrictEqual([...command, ...roots]);
    expect(commandFor("judge")).toStrictEqual([
      ...command,
      "-f",
      "json",
      ...roots,
    ]);
    expect(commandFor("fix")).toStrictEqual([...command, "--fix", ...roots]);
  });

  it("fixes only when told to", () => {
    expect(service.fixes({ configuration: CONFIGURATION })).toBe(false);
    expect(service.fixes({ configuration: CONFIGURATION, fix: true })).toBe(
      true,
    );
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
        { stdout: JSON.stringify({ diagnostics: entries }) },
        roots,
      );
    }

    /** One finding of a report. */
    function entry(file: string, severity: string): object {
      return { filename: file, severity };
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
      ["text that is not JSON", "bad"],
      ["a list", "[]"],
      ["a report with no diagnostics", "{}"],
      ["a diagnostic that is not an object", '{"diagnostics":[null]}'],
    ])("refuses %s rather than reading it as clean", (_name, stdout) => {
      expect(service.chargedRoots({ stdout }, roots)).toBeUndefined();
    });
  });
});
