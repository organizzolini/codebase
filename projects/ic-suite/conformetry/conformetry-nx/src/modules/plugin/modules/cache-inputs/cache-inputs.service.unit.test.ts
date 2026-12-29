import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";

import {
  InstanceDiscoveryModule,
  TemplateDiscoveryModule,
} from "@conformetry/core";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  ConfigurationSourcesModule,
  TaskOutputsModule,
} from "@codebase/processes";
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

const OPTIONS = {
  imports: [
    ConfigurationSourcesModule,
    InstanceDiscoveryModule,
    TaskOutputsModule,
    TemplateDiscoveryModule,
  ],
};

describe(CacheInputsService, () => {
  let service: CacheInputsService;
  let root: string;

  function list(plugin = "{}"): InferredInput[] {
    return service.list({
      configuration: CONFIGURATION,
      configurationPath: path.join(root, "app/conformetry.config.ts"),
      expectedPlugin: [{ content: plugin, filePath: "generators.json" }],
      workspaceRoot: root,
    });
  }

  /** The commands Nx runs for their output, which is what it hashes. */
  function readCommands(inputs: InferredInput[]): string[] {
    return inputs.flatMap((input) =>
      typeof input === "object" ? [input.runtime] : [],
    );
  }

  function hash(inputs = list()): string {
    return readCommands(inputs)
      .map((command) =>
        execFileSync("sh", ["-c", command], { cwd: root, encoding: "utf8" }),
      )
      .join("\n");
  }

  /** The inputs of the instances named, in one project. */
  function listOfInstances(
    names: string[],
    projectRoots = ["packages/a"],
  ): InferredInput[] {
    return (
      service
        .listOfInstances({
          configuration: CONFIGURATION,
          instances: new Map([
            [
              "packages/a",
              names.map((name) => ({
                name,
                path: path.join(root, "packages/a"),
                substitutions: { name },
              })),
            ],
          ]),
          projectRoots,
          workspaceRoot: root,
        })
        .get("packages/a") ?? []
    );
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
      "{projectRoot}/**/*",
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
    const [, encoded = ""] =
      /"([\w+/=]+)"/u.exec(readCommands(list())[0] ?? "") ?? [];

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

  it("changes with the plugin a validation expects to be emitted", () => {
    expect(hash(list("[]"))).not.toBe(hash());
  });

  describe("listOfInstances", () => {
    /** Has git ignore some files, in the workspace itself. */
    function ignore(rules: string): void {
      execFileSync("git", ["init", "--quiet", root]);
      writeFileTree(root, { ".gitignore": rules });
    }

    beforeEach(() => {
      writeFileTree(root, {
        "packages/a/gears/a.ts": "a",
        "packages/a/gears/other.ts": "b",
      });
    });

    it("adds nothing for files Nx hashes itself", () => {
      ignore("other.ts\n");

      expect(listOfInstances(["gears"])).toStrictEqual([]);
    }, 30_000);

    it.each([
      ["git", ".gitignore", ["packages/a"]],
      ["Nx", ".nxignore", ["packages/a"]],
      ["a project beneath", "", ["packages/a", "packages/a/gears"]],
    ])(
      "changes with a described file that %s keeps from the project",
      (_case, rules, projectRoots) => {
        ignore("");
        if (rules !== "") writeFileTree(root, { [rules]: "gears\n" });

        const before = hash(listOfInstances(["gears"], projectRoots));

        writeFileTree(root, { "packages/a/gears/other.ts": "// Edited" });

        expect(before).not.toBe("");
        expect(hash(listOfInstances(["gears"], projectRoots))).toBe(before);

        writeFileTree(root, { "packages/a/gears/a.ts": "// Edited" });

        expect(hash(listOfInstances(["gears"], projectRoots))).not.toBe(before);
      },
      30_000,
    );

    it("splits many files over commands a Windows shell can still take", () => {
      const names = Array.from({ length: 41 }, (_name, index) => `n${index}`);

      ignore("packages\n");
      writeFileTree(
        root,
        Object.fromEntries(
          names.map((name) => [`packages/a/${name}/a.ts`, name]),
        ),
      );

      const commands = readCommands(listOfInstances(names));

      expect(commands).toHaveLength(2);
      expect(
        Math.max(...commands.map((command) => command.length)),
      ).toBeLessThan(8191);
    }, 30_000);
  });
});
