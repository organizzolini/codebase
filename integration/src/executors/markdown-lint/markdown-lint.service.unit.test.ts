import { describe, expect, it } from "vitest";

import { ExecutionService, NxExecutorService } from "@codebase/processes";

import { MarkdownLintService } from "./markdown-lint.service";

const CONFIGURATION = "configuration/tool.config";

const service = new MarkdownLintService(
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

describe(MarkdownLintService, () => {
  it("names every Markdown file under each project", () => {
    const rest = [
      "--config",
      CONFIGURATION,
      "projects/a/**/*.md",
      "projects/b/**/*.md",
    ];

    expect(commandFor("judge")).toStrictEqual([
      "/workspace/node_modules/.bin/markdownlint-cli2",
      ...rest,
    ]);
    expect(commandFor("fix")).toStrictEqual([
      "/workspace/node_modules/.bin/markdownlint-cli2",
      "--fix",
      ...rest,
    ]);
  });

  it("fixes only when told to", () => {
    expect(service.fixes({ configuration: CONFIGURATION })).toBe(false);
    expect(service.fixes({ configuration: CONFIGURATION, fix: true })).toBe(
      true,
    );
  });

  it.each(["stderr", "stdout"])(
    "charges every project that holds a file a finding on %s names",
    (stream) => {
      expect(
        service.chargedRoots(
          {
            stderr: "",
            stdout: "",
            [stream]:
              "Summary: 1 issue\n./projects/b/README.md:12 MD013/line-length",
          },
          ["projects/a", "projects/b", "projects/a/nested"],
        ),
      ).toStrictEqual(new Set(["projects/b"]));
    },
  );
});
