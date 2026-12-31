import { describe, expect, it } from "vitest";

import { buildLintTool, CONFIGURATION } from "../../../testing/mocks";

import { YamlLintService } from "./yaml-lint.service";

const { commandFor, service } = buildLintTool(YamlLintService);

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
