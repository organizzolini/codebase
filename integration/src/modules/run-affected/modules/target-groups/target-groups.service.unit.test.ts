import fs from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { NxService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TargetGroupsService } from "./target-groups.service";

type Targets = Record<string, { dependsOn?: unknown[]; executor?: string }>;

const CHECK = { executor: "nx:run-commands" };

describe(TargetGroupsService, () => {
  /** Expands a target over a graph of these projects. */
  const expand = async (
    target: string,
    projects: Record<string, Targets>,
  ): Promise<{
    expansion: ReturnType<TargetGroupsService["expand"]>;
    file: string;
  }> => {
    const { instance, module } = await buildTestingModule(TargetGroupsService, {
      mocks: [NxService],
    });
    let file = "";

    vi.mocked(module.get(NxService).graph).mockImplementation((path) => {
      file = path;
      fs.writeFileSync(
        path,
        JSON.stringify({
          graph: {
            nodes: Object.fromEntries(
              Object.entries(projects).map(([name, targets]) => [
                name,
                { data: { targets } },
              ]),
            ),
          },
        }),
      );
    });

    return { expansion: instance.expand(target), file };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TargetGroupsService, {
      mocks: [NxService],
    });

    expect(instance).toBeInstanceOf(TargetGroupsService);
  });

  it("replaces a group with the checks any project gives it", async () => {
    expect.hasAssertions();

    const group = {
      dependsOn: ["eslint", "helm-lint", "ruff-lint"],
      executor: "nx:noop",
    };
    const { expansion } = await expand("lint-code", {
      deployment: { eslint: CHECK, "helm-lint": CHECK, "lint-code": group },
      lexico: { eslint: CHECK, "lint-code": group },
    });

    // No project defines `ruff-lint`, so it is not asked for.
    expect(expansion).toStrictEqual({
      exclude: [],
      targets: ["eslint", "helm-lint"],
    });
  });

  it("expands every target of a list, and leaves a check as it is", async () => {
    expect.hasAssertions();

    const { expansion } = await expand("format-code,lint-code,erd", {
      lexico: {
        erd: CHECK,
        eslint: CHECK,
        "format-code": { dependsOn: ["oxfmt"], executor: "nx:noop" },
        "lint-code": { dependsOn: ["eslint"], executor: "nx:noop" },
        oxfmt: CHECK,
      },
    });

    expect(expansion.targets).toStrictEqual(["erd", "eslint", "oxfmt"]);
  });

  it("does not take a check's own dependencies for members", async () => {
    expect.hasAssertions();

    const { expansion } = await expand("codometer-measure-build", {
      lexico: {
        build: CHECK,
        "codometer-measure-build": { ...CHECK, dependsOn: ["build"] },
      },
    });

    expect(expansion.targets).toStrictEqual(["codometer-measure-build"]);
  });

  it("ignores a dependency on other projects", async () => {
    expect.hasAssertions();

    const { expansion } = await expand("build", {
      processes: {
        build: { dependsOn: ["^build", { target: "x" }], executor: "nx:noop" },
      },
      testing: { build: { executor: "nx:noop" } },
    });

    expect(expansion.targets).toStrictEqual(["build"]);
  });

  it("excludes a project that has a check but never joined the group", async () => {
    expect.hasAssertions();

    const { expansion } = await expand("build-projects", {
      compliance: { build: CHECK },
      documentation: { oxfmt: CHECK },
      lexico: {
        build: CHECK,
        "build-projects": { dependsOn: ["build"], executor: "nx:noop" },
      },
    });

    expect(expansion).toStrictEqual({
      exclude: ["compliance"],
      targets: ["build"],
    });
  });

  it("removes the graph it wrote", async () => {
    expect.hasAssertions();

    const { file } = await expand("erd", {});

    expect(file).not.toBe("");
    expect(fs.existsSync(file)).toBe(false);
  });
});
