import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { KnipService } from "./knip.service";

const CONFIGURATION = "configuration/tool.config";

const service = new KnipService(new NxExecutorService(new ExecutionService()));

/** The command line over two projects, for one purpose. */
function commandFor(purpose: "fix" | "judge" | "report"): readonly string[] {
  return service.buildCommand({
    options: { configuration: CONFIGURATION },
    purpose,
    roots: ["projects/a", "projects/b"],
    workspaceRoot: "/workspace",
  });
}

describe(KnipService, () => {
  it("names each project as a workspace, and asks for JSON only to judge", () => {
    const command = [
      "/workspace/node_modules/.bin/knip",
      "--config",
      CONFIGURATION,
      "--directory",
      "/workspace",
    ];
    const roots = ["--workspace", "projects/a", "--workspace", "projects/b"];

    expect(commandFor("report")).toStrictEqual([...command, ...roots]);
    expect(commandFor("judge")).toStrictEqual([
      ...command,
      "--reporter",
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

    /** The projects charged for issues in the given files. */
    function charged(files: string[]): ReadonlySet<string> | undefined {
      const entries = files.map((file) => ({ file, files: [{ name: file }] }));

      return service.chargedRoots(
        { stdout: JSON.stringify({ issues: entries }) },
        roots,
      );
    }

    it("charges the deepest project that holds each file", () => {
      expect(
        charged(["projects/a/nested/x.ts", "./projects/b/y.ts"]),
      ).toStrictEqual(new Set(["projects/a/nested", "projects/b"]));
    });

    it("does not charge a workspace for an issue outside it", () => {
      expect(
        charged(["projects/ab/x.ts", "infrastructure/project.json"]),
      ).toStrictEqual(new Set());
    });

    it("reads an empty report as no findings", () => {
      expect(charged([])).toStrictEqual(new Set());
    });

    it.each([
      ["text that is not JSON", "not json"],
      ["JSON with no issues list", "{}"],
      ["an issue with no file", '{"issues":[{"files":[]}]}'],
      ["JSON that is a list rather than a report", "[]"],
      ["an issue that is not an object", '{"issues":[5]}'],
    ])("refuses %s rather than reading it as clean", (_name, stdout) => {
      expect(service.chargedRoots({ stdout }, roots)).toBeUndefined();
    });
  });
});
