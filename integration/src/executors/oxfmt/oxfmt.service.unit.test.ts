import { describe, expect, it } from "vitest";

import { buildLintTool, CONFIGURATION } from "../../../testing/mocks";

import { OxfmtService } from "./oxfmt.service";

const { commandFor, service } = buildLintTool(OxfmtService);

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
