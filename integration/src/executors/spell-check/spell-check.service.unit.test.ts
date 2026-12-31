import { describe, expect, it } from "vitest";

import { buildLintTool, CONFIGURATION } from "../../../testing/mocks";

import { SpellCheckService } from "./spell-check.service";

const { commandFor, service } = buildLintTool(SpellCheckService);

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
