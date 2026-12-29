import { beforeAll, describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { HashedFilesService } from "./hashed-files.service";

import type { ListMissingArguments } from "./hashed-files.types";

describe(HashedFilesService, () => {
  let service: HashedFilesService;

  /** Asks of one file of `packages/app`, whose target hashes `source`. */
  function isHashed(
    {
      file = "packages/app/README.md",
      ...args
    }: Partial<ListMissingArguments> & { file?: string },
    manifests: Record<string, string> = {},
  ): boolean {
    const workspaceRoot = createTemporaryDirectory("hashed-files");
    writeFileTree(workspaceRoot, manifests);

    const missing = service.listMissing([file], {
      inputs: ["source", "^source"],
      namedInputs: { source: ["default"] },
      projectRoot: "packages/app",
      projectRoots: [".", "packages/app"],
      workspaceRoot,
      ...args,
    });

    return missing.length === 0;
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(HashedFilesService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(HashedFilesService);

    expect(instance).toBeInstanceOf(HashedFilesService);
  });

  it.each<[string, boolean, Parameters<typeof isHashed>[0]]>([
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
    [
      "a workspace input naming another project's file",
      true,
      {
        file: "tools/limits.mjs",
        inputs: ["source", "{workspaceRoot}/tools/*.mjs"],
      },
    ],
    [
      "a workspace input leaving the file out, which Nx does not heed",
      true,
      { inputs: ["source", "!{workspaceRoot}/packages/app/README.md"] },
    ],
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
