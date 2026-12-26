import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { YamlLintService } from "./yaml-lint.service";

const CONFIGURATION = "configuration/tool.config";

const service = new YamlLintService(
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

describe(YamlLintService, () => {
  it("runs yamllint through uv, asking for one line a finding only to judge", () => {
    const command = [
      "uv",
      "run",
      "--project",
      "configuration/python",
      "yamllint",
      "-c",
      CONFIGURATION,
    ];
    const roots = ["projects/a", "projects/b"];

    expect(commandFor("report")).toStrictEqual([...command, ...roots]);
    expect(commandFor("judge")).toStrictEqual([
      ...command,
      "-f",
      "parsable",
      ...roots,
    ]);
  });

  it("never fixes", () => {
    expect(service.fixes()).toBe(false);
  });

  it("charges every project that holds a file a finding names", () => {
    expect(
      service.chargedRoots(
        {
          stderr: "",
          stdout:
            "projects/a/f.yaml:1:10: [warning] line too long\n./projects/b/g.yaml:2:1: [error] syntax error",
        },
        ["projects/a", "projects/b", "projects/a/nested"],
      ),
    ).toStrictEqual(new Set(["projects/b"]));
  });
});
