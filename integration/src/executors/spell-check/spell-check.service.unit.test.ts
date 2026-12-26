import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { SpellCheckService } from "./spell-check.service";

const CONFIGURATION = "configuration/tool.config";

const service = new SpellCheckService(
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

describe(SpellCheckService, () => {
  it("names the configuration and a glob under each project", () => {
    const command = commandFor("judge");
    const files =
      "**/*.{ts,tsx,js,jsx,mts,cts,mjs,cjs,json,jsonc,json5,css,scss,html,yaml,yml,md,mdx,py,ipynb,sql}";

    expect(command).toStrictEqual([
      "/workspace/node_modules/.bin/cspell",
      "--config",
      CONFIGURATION,
      `projects/a/${files}`,
      `projects/b/${files}`,
      "--no-progress",
      "--no-summary",
      "--gitignore",
      "--gitignore-root",
      ".",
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
            "CSpell: Files checked: 2\n./projects/a/nested/y.md:9:1 - Unknown word (zzz)\nprojects/ab/x.ts:1:1 - Unknown word (zzz)",
        },
        ["projects/a", "projects/b", "projects/a/nested"],
      ),
    ).toStrictEqual(new Set(["projects/a", "projects/a/nested"]));
  });
});
