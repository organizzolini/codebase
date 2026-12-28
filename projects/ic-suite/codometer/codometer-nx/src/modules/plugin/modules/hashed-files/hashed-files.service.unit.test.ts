import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HashedFilesService } from "./hashed-files.service";

import type { IsHashedArguments } from "./hashed-files.types";

describe(HashedFilesService, () => {
  let service: HashedFilesService;

  /** Asks of one file of `packages/app`, whose target hashes `source`. */
  function isHashed(
    args: Partial<IsHashedArguments>,
    manifests: Record<string, string> = {},
  ): boolean {
    const workspaceRoot = createTemporaryDirectory("hashed-files");
    writeFileTree(workspaceRoot, manifests);

    return service.isHashed({
      file: "packages/app/README.md",
      inputs: ["source", "^source"],
      namedInputs: { source: ["default"] },
      projectRoot: "packages/app",
      projectRoots: [".", "packages/app"],
      workspaceRoot,
      ...args,
    });
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(HashedFilesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(HashedFilesService);

    expect(instance).toBeInstanceOf(HashedFilesService);
  });

  it.each<[string, boolean, Partial<IsHashedArguments>]>([
    ["an input naming every file", true, {}],
    ["Nx's own default", true, { inputs: ["default"], namedInputs: {} }],
    [
      "an input leaving markdown out",
      false,
      { namedInputs: { source: ["default", "!{projectRoot}/**/*.md"] } },
    ],
    [
      "an input naming other files",
      false,
      { namedInputs: { source: ["{projectRoot}/src/**/*"] } },
    ],
    [
      "an extra input leaving the file out",
      false,
      { inputs: ["source", "!{projectRoot}/README.md"] },
    ],
    [
      "an extra input naming the file",
      true,
      {
        inputs: ["source", "{projectRoot}/README.md"],
        namedInputs: { source: ["{projectRoot}/src/**/*"] },
      },
    ],
    [
      "a project at the root",
      true,
      { file: "README.md", projectRoot: ".", projectRoots: ["."] },
    ],
    ["a deeper project's file", false, { projectRoot: "." }],
    ["another project's file", false, { file: "packages/application/a.md" }],
    ["an input Nx cannot expand", false, { inputs: [{ input: "missing" }] }],
  ])("given %s, answers %s", (_case, expected, args) => {
    expect(isHashed(args)).toBe(expected);
  });

  it.each([
    ["package.json", { nx: { namedInputs: { source: [] } } }],
    ["project.json", { namedInputs: { source: ["{projectRoot}/src/**"] } }],
  ])("reads the project's own inputs from its %s", (manifest, contents) => {
    expect(
      isHashed({}, { [`packages/app/${manifest}`]: JSON.stringify(contents) }),
    ).toBe(false);
  });
});
