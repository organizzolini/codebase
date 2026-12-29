import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { ConfigurationSourcesModule } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CacheInputsService } from "./cache-inputs.service";

import type { InferredInput } from "./cache-inputs.types";
import type { ConformetryConfiguration } from "@conformetry/interface";

const CONFIGURATION: ConformetryConfiguration = {
  generators: [
    { inputs: {}, instances: [], name: "a", templatePath: "templates/widget" },
    { inputs: {}, instances: [], name: "b", templatePath: "templates/missing" },
  ],
};

const OPTIONS = { imports: [ConfigurationSourcesModule] };

describe(CacheInputsService, () => {
  let service: CacheInputsService;
  let root: string;

  function list(
    configurationPath = "app/conformetry.config.ts",
  ): InferredInput[] {
    return service.list({
      configuration: CONFIGURATION,
      configurationPath: path.join(root, configurationPath),
      workspaceRoot: root,
    });
  }

  /** The command Nx runs for its output, which is what it hashes. */
  function readCommand(): string {
    const runtime = list().find((input) => typeof input === "object");

    return runtime?.runtime ?? "";
  }

  function hash(): string {
    return execFileSync("sh", ["-c", readCommand()], {
      cwd: root,
      encoding: "utf8",
    });
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      CacheInputsService,
      OPTIONS,
    ));
  });

  beforeEach(() => {
    // A folder above the workspace, which a configuration may import from.
    root = path.join(createTemporaryDirectory("cache-inputs"), "it's");
    writeFileTree(path.dirname(root), {
      "it's/.conformetry/nx-generators/generators.json": "{}",
      "it's/app/conformetry.config.ts": `import { generators } from "../gen/list";
import { outside } from "../../outside";
export default { generators, outside };`,
      "it's/gen/hooks.ts": "export const postGenerate = () => {};",
      "it's/gen/list.ts": `import { postGenerate } from "./hooks";
export const generators = [{ hooks: { postGenerate } }];`,
      "it's/templates/widget/settings.json": "{}",
      "it's/templates/widget/{{name}}/a.ts": "a",
      "outside.ts": "export const outside = 1;",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CacheInputsService, OPTIONS);

    expect(instance).toBeInstanceOf(CacheInputsService);
  });

  it("names the configuration, what it imports, the emitted plugin and the templates", () => {
    expect(list()).toStrictEqual([
      "default",
      "{workspaceRoot}/app/conformetry.config.ts",
      "{workspaceRoot}/gen/list.ts",
      "{workspaceRoot}/gen/hooks.ts",
      "{workspaceRoot}/.conformetry/nx-generators/**/*",
      "{workspaceRoot}/templates/widget/**/*",
      "{workspaceRoot}/templates/missing/**/*",
      { runtime: expect.stringMatching(/^node -e '[^']+'$/u) as string },
    ]);
  });

  it("names no path of this machine, so a shared cache still hits", () => {
    const [, encoded = ""] = /"([\w+/=]+)"/u.exec(readCommand()) ?? [];

    expect(Buffer.from(encoded, "base64").toString()).not.toContain(root);
  });

  it("prints the same digest for the same contents", () => {
    expect(hash()).toMatch(/^[A-Za-z0-9+/]{43}=$/u);
    expect(hash()).toBe(hash());
  });

  // The files Nx cannot hash itself: ignored by git, or above the workspace.
  it.each([
    ["a file the configuration imports", "gen/list.ts"],
    ["a hook", "gen/hooks.ts"],
    ["a file outside the workspace", "../outside.ts"],
    ["the emitted plugin", ".conformetry/nx-generators/generators.json"],
    ["a template", "templates/widget/settings.json"],
    ["a template file added", "templates/widget/b.ts"],
  ])("changes with %s", (_case, file) => {
    const before = hash();

    writeFileTree(root, { [file]: "// Edited" });

    expect(hash()).not.toBe(before);
  });

  it("changes when a template file is removed", () => {
    const before = hash();

    rmSync(path.join(root, "templates/widget/settings.json"));

    expect(hash()).not.toBe(before);
  });
});
