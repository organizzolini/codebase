import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { OxfmtService } from "./oxfmt.service";

const CONFIGURATION = "configuration/tool.config";

const service = new OxfmtService(new NxExecutorService(new ExecutionService()));

/** The command line over two projects, for one purpose. */
function commandFor(purpose: "fix" | "judge" | "report"): readonly string[] {
  return service.buildCommand({
    options: { configuration: CONFIGURATION },
    purpose,
    roots: ["projects/a", "projects/b"],
    workspaceRoot: "/workspace",
  });
}

describe(OxfmtService, () => {
  it.each([
    ["fix", "--write"],
    ["judge", "--list-different"],
    ["report", "--check"],
  ] as const)("runs oxfmt to %s with %s", (purpose, flag) => {
    expect(commandFor(purpose)).toStrictEqual([
      "/workspace/node_modules/.bin/oxfmt",
      "-c",
      CONFIGURATION,
      "--ignore-path",
      "configuration/lint/.oxfmtignore",
      flag,
      "projects/a",
      "projects/b",
    ]);
  });

  it("fixes only when told to", () => {
    expect(service.fixes({ configuration: CONFIGURATION })).toBe(false);
    expect(service.fixes({ configuration: CONFIGURATION, write: true })).toBe(
      true,
    );
  });

  it("charges every project that holds a file a finding names", () => {
    expect(
      service.chargedRoots(
        { stdout: "./projects/b/src/x.ts\nprojects/ab/x.ts\n" },
        ["projects/a", "projects/b", "projects/a/nested"],
      ),
    ).toStrictEqual(new Set(["projects/b"]));
  });
});
