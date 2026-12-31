import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { GenerationService } from "@conformetry/core";
import { createMock } from "@golevelup/ts-vitest";
import { createTree } from "nx/src/generators/testing-utils/create-tree";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import {
  createTemporaryDirectory,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DEFAULT_OUTPUT_PATH,
  DEFAULT_PACKAGE_NAME,
} from "../generator/generator.constants";
import { GeneratorService } from "../generator/generator.service";

import { PluginModule } from "./plugin.module";
import { PluginService } from "./plugin.service";

import type { ProjectScope } from "../instances/instances.types";
import type { InferredTarget } from "./plugin.types";
import type { TargetConfiguration, Tree } from "@nx/devkit";
import type { MockInstance } from "vitest";

const WIDGETS: ProjectScope = {
  name: "widgets",
  root: "packages/widgets",
  tags: ["type:package"],
};

const EMPTY: ProjectScope = {
  name: "empty",
  root: "packages/empty",
  tags: ["type:package"],
};

/**
 * Writes a workspace holding one conforming module, one drifted module, and a
 * project with nothing to validate.
 */
async function populateWorkspace(workspaceRoot: string): Promise<void> {
  const templatePath = path.join(workspaceRoot, "templates/widget");

  // A module template contains the folder it produces, so its tree is laid
  // over `src/modules` rather than over the module directory itself.
  await mkdir(path.join(templatePath, "{{nameKebabCase}}"), {
    recursive: true,
  });
  await writeFile(
    path.join(
      templatePath,
      "{{nameKebabCase}}",
      "{{nameKebabCase}}.config.json",
    ),
    '{\n  "kind": "widget",\n  "name": "{{nameKebabCase}}"\n}\n',
    "utf8",
  );

  const modulePath = path.join(
    workspaceRoot,
    "packages/widgets/src/modules/gears",
  );

  await mkdir(modulePath, { recursive: true });
  await writeFile(
    path.join(modulePath, "gears.config.json"),
    '{\n  "name": "gears"\n}\n',
    "utf8",
  );
  await mkdir(path.join(workspaceRoot, "packages/empty"), { recursive: true });

  for (const project of [WIDGETS, EMPTY]) {
    await writeFile(
      path.join(workspaceRoot, project.root, "project.json"),
      JSON.stringify({ name: project.name, tags: project.tags }),
      "utf8",
    );
  }

  // A project.json naming neither itself nor its tags: both fall back.
  await mkdir(path.join(workspaceRoot, "packages/nameless"), {
    recursive: true,
  });
  await writeFile(
    path.join(workspaceRoot, "packages/nameless/project.json"),
    JSON.stringify({ tags: "not-a-list" }),
    "utf8",
  );

  // A project.json holding no object at all.
  await mkdir(path.join(workspaceRoot, "packages/empty-json"), {
    recursive: true,
  });
  await writeFile(
    path.join(workspaceRoot, "packages/empty-json/project.json"),
    "null",
    "utf8",
  );

  // The workspace-level project, holding no instance of its own.
  await writeFile(
    path.join(workspaceRoot, "project.json"),
    JSON.stringify({ name: "codebase", tags: [] }),
    "utf8",
  );
  await writeFile(
    path.join(workspaceRoot, "conformetry.config.json"),
    JSON.stringify({
      generators: [
        {
          instances: [
            {
              patterns: ["packages/*/src/modules/*"],
              substitutions: { type: "packages" },
            },
          ],
          name: "widget",
          templatePath: "templates/widget",
        },
      ],
    }),
    "utf8",
  );
}

/**
 * Writes a configuration whose hooks are functions, so it must be a module.
 *
 * Declares the same generator as the JSON configuration.
 */
async function writeHooksConfiguration(workspaceRoot: string): Promise<string> {
  const configurationPath = path.join(workspaceRoot, "hooks.config.mjs");

  await writeFile(
    configurationPath,
    [
      'import path from "node:path";',
      "",
      "export default { generators: [",
      "  {",
      "    hooks: {",
      "      postGenerate: async (context) => {",
      "        const receiptPath = path.join(",
      "          context.configurationDirectoryPath,",
      '          "receipts",',
      "          `${context.input.name}.log`,",
      "        );",
      "",
      String.raw`        await context.filesystem.writeFile(receiptPath, "stamped\n");`,
      "        context.generatedFilePaths.push(receiptPath);",
      "      },",
      "      preGenerate: (context) => {",
      '        if (context.input.name === "forbidden") {',
      '          throw new Error("Refused the name forbidden");',
      "        }",
      "      },",
      "    },",
      "    instances: [",
      "      {",
      '        patterns: ["packages/*/src/modules/*"],',
      '        substitutions: { type: "packages" },',
      "      },",
      "    ],",
      '    name: "widget",',
      '    templatePath: "templates/widget",',
      "  },",
      "] };",
      "",
    ].join("\n"),
    "utf8",
  );

  return configurationPath;
}

describe(PluginService, () => {
  const readWorkspaceRoot = useTemporaryDirectory("nx-plugin");
  // Spied on the shared class prototype: the service under test is resolved
  // from `PluginModule`, so it logs through the module's own logger rather
  // than a mock the builder could hand it, and a prototype spy intercepts
  // every instance's calls no matter which module constructed it.
  let errorSpy: MockInstance<typeof LoggerService.prototype.error>;
  let infoSpy: MockInstance<typeof LoggerService.prototype.info>;
  let setContextSpy: MockInstance<typeof LoggerService.prototype.setContext>;
  let warnSpy: MockInstance<typeof LoggerService.prototype.warn>;
  let options: { configurationPath: string };
  let service: PluginService;
  let workspaceRoot: string;

  beforeAll(async () => {
    // The daemon would answer for this repository.
    vi.stubEnv("NX_DAEMON", "false");
    errorSpy = vi
      .spyOn(LoggerService.prototype, "error")
      .mockImplementation(() => {});
    infoSpy = vi
      .spyOn(LoggerService.prototype, "info")
      .mockImplementation(() => {});
    setContextSpy = vi
      .spyOn(LoggerService.prototype, "setContext")
      .mockImplementation(() => {});
    warnSpy = vi
      .spyOn(LoggerService.prototype, "warn")
      .mockImplementation(() => {});

    const built = await buildTestingModule(PluginService, {
      imports: [PluginModule],
    });

    service = built.instance;
    workspaceRoot = readWorkspaceRoot();
    await populateWorkspace(workspaceRoot);
    options = {
      configurationPath: path.join(workspaceRoot, "conformetry.config.json"),
    };

    // The plugin refuses to run against a stale emitted plugin, so the
    // fixture emits a current one the way `nx sync` would.
    const generatorService = await built.module.resolve(GeneratorService);
    const emittedFiles = await generatorService.emitPlugin({
      configurationPath: options.configurationPath,
      outputPath: DEFAULT_OUTPUT_PATH,
      packageName: DEFAULT_PACKAGE_NAME,
    });

    for (const emittedFile of emittedFiles) {
      const absolutePath = path.join(workspaceRoot, emittedFile.filePath);

      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, emittedFile.content, "utf8");
    }
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PluginService, {
      imports: [PluginModule],
    });

    expect(instance).toBeInstanceOf(PluginService);
  });

  it("sets logger context", async () => {
    // Its own module: the shared setup clears mocks between tests, so a
    // constructor call recorded during `beforeAll` is no longer observable.
    await buildTestingModule(PluginService, { imports: [PluginModule] });

    expect(setContextSpy).toHaveBeenCalledWith("PluginService");
  });

  describe("inferTargets", () => {
    it("falls back to the root as a name, and to no tags", async () => {
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: ["packages/nameless/project.json"],
        workspaceRoot,
      });

      expect(targets.size).toBe(0);
    });

    it("survives a project.json that holds no object", async () => {
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: ["packages/empty-json/project.json"],
        workspaceRoot,
      });

      expect(targets.size).toBe(0);
    });

    it("leaves the root project out when other projects hold every instance", async () => {
      // A target there would duplicate every other project's work.
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: [
          "packages/widgets/project.json",
          "project.json",
        ],
        workspaceRoot,
      });

      expect([...targets.keys()]).toStrictEqual(["packages/widgets"]);
    });

    it.each([
      [
        "by its package.json alone",
        "package.json",
        '{"name":"single","nx":{}}',
      ],
      ["by a project.json with comments", "project.json", "{ /* single */ }"],
    ])(
      "infers a target onto a single project at the root, declared %s",
      async (_case, manifest, content) => {
        const singleRoot = createTemporaryDirectory("nx-single");

        writeFileTree(singleRoot, {
          "conformetry.config.json": JSON.stringify({
            generators: [
              {
                instances: [{ patterns: ["src/modules/*"] }],
                name: "widget",
                templatePath: "templates/widget",
              },
            ],
          }),
          [manifest]: content,
          "src/modules/gears/gears.config.json": "{}",
        });

        const targets = await service.inferTargets({
          options: { configurationPath: "conformetry.config.json" },
          projectConfigurationFiles: [manifest],
          workspaceRoot: singleRoot,
        });

        expect([...targets.keys()]).toStrictEqual(["."]);
      },
    );

    it("infers a validation target onto a project holding instances", async () => {
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: ["packages/widgets/project.json"],
        workspaceRoot,
      });

      expect(targets.get("packages/widgets")).toStrictEqual({
        "conformetry-validate": {
          cache: true,
          executor: "@conformetry/nx:validate",
          // The configuration, emitted plugin, and every configured
          // template invalidate the cache, so a cache hit cannot skip the
          // drift check the executor performs, nor survive a template edit.
          // The template hash reads the disk, so it also sees template files
          // a workspace hides from Nx.
          inputs: [
            "{projectRoot}/**/*",
            "{workspaceRoot}/conformetry.config.json",
            "{workspaceRoot}/.conformetry/nx-generators/**/*",
            "{workspaceRoot}/templates/widget/**/*",
            { runtime: expect.stringContaining('node -e "') as string },
            // The instance's files, whatever Nx sees of them.
            { runtime: expect.stringContaining('node -e "') as string },
          ],
          options,
        },
      });
    });

    it("reads a workspace-relative configurationPath from the workspace root, not the cwd", async () => {
      const targets = await service.inferTargets({
        options: { configurationPath: "conformetry.config.json" },
        projectConfigurationFiles: ["packages/widgets/project.json"],
        workspaceRoot,
      });

      expect(targets.get("packages/widgets")).toBeDefined();
    });

    it("runs again when a file the configuration imports changes, or the emitted plugin", async () => {
      const root = createTemporaryDirectory("nx-imports");

      writeFileTree(root, {
        ".conformetry/nx-generators/generators.json": "{}",
        "conformetry.config.ts":
          'import { generators } from "./gen/list";\nexport default { generators };',
        "gen/list.ts": `export const generators = [
  { instances: [{ patterns: ["instances/*"] }], name: "a", templatePath: "templates/a" },
];`,
        "instances/gears/gears.md": "",
        "project.json": "{}",
      });

      const targets = await service.inferTargets({
        options: { configurationPath: "conformetry.config.ts" },
        projectConfigurationFiles: ["project.json"],
        workspaceRoot: root,
      });
      const inputs = targets.get(".")?.["conformetry-validate"]?.inputs ?? [];
      const command = inputs.find((input) => typeof input === "object");
      const hash = (): string =>
        execFileSync("sh", ["-c", command?.runtime ?? ""], {
          cwd: root,
          encoding: "utf8",
        });
      const digests = [hash()];

      for (const file of [
        "gen/list.ts",
        ".conformetry/nx-generators/generators.json",
      ]) {
        writeFileTree(root, { [file]: "// Edited" });
        digests.push(hash());
      }

      expect(inputs).toContain("{workspaceRoot}/gen/list.ts");
      expect(new Set(digests).size).toBe(3);
    });

    it("runs again when a project joins those a generator offers", async () => {
      const root = createTemporaryDirectory("nx-offers");
      const read = async (...names: string[]): Promise<unknown> => {
        const targets = await service.inferTargets({
          options: { configurationPath: "conformetry.config.json" },
          projectConfigurationFiles: names.map(
            (name) => `packages/${name}/project.json`,
          ),
          workspaceRoot: root,
        });

        return targets.get("packages/a")?.["conformetry-validate"]?.inputs;
      };

      writeFileTree(root, {
        "conformetry.config.json": JSON.stringify({
          generators: [
            {
              inputs: { project: { type: "string" } },
              instances: [{ patterns: ["instances/*"], tags: ["kind:docs"] }],
              name: "a",
              templatePath: "templates/a",
            },
          ],
        }),
        "packages/a/instances/gears/gears.md": "",
        "packages/a/project.json": '{"name":"a","tags":["kind:docs"]}',
      });

      const before = await read("a");

      writeFileTree(root, {
        "packages/b/project.json": '{"name":"b","tags":["kind:docs"]}',
      });

      expect(before).toBeDefined();
      await expect(read("a", "b")).resolves.not.toStrictEqual(before);
    });

    it("gives each registration's target its own configuration, and expects the first's plugin alone", async () => {
      const root = createTemporaryDirectory("nx-registrations");
      const infer = async (
        configurationPath: string,
        first: string,
      ): Promise<InferredTarget | undefined> => {
        writeFileTree(root, {
          "nx.json": JSON.stringify({
            plugins: [
              {
                options: { configurationPath: first },
                plugin: "@conformetry/nx",
              },
            ],
          }),
        });
        const targets = await service.inferTargets({
          options: { configurationPath },
          projectConfigurationFiles: ["project.json"],
          workspaceRoot: root,
        });

        return targets.get(".")?.["conformetry-validate"];
      };

      writeFileTree(root, {
        "a.json": JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["instances/*"] }],
              name: "a",
              templatePath: "templates/a",
            },
          ],
        }),
        "instances/gears/gears.md": "",
        "project.json": "{}",
        "templates/a/{{nameKebabCase}}/{{nameKebabCase}}.md": "",
      });

      const second = await infer("a.json", "b.json");

      expect(second?.options).toStrictEqual({ configurationPath: "a.json" });

      // Nothing was emitted: only the first registration's run minds.
      const run = {
        options: { configurationPath: "a.json" },
        projectRoot: ".",
        workspaceRoot: root,
      };

      await expect(service.runValidation(run)).resolves.toMatchObject({
        ok: true,
      });

      const first = await infer("a.json", "a.json");

      expect(first?.inputs).not.toStrictEqual(second?.inputs);
      await expect(service.runValidation(run)).rejects.toThrow("Run `nx sync`");
    });

    it("infers nothing onto a project with no instances", async () => {
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: ["packages/empty/project.json"],
        workspaceRoot,
      });

      expect(targets.has("packages/empty")).toBe(false);
    });

    it("honours a configured target name", async () => {
      const targets = await service.inferTargets({
        options: { ...options, validateTargetName: "conform" },
        projectConfigurationFiles: ["packages/widgets/project.json"],
        workspaceRoot,
      });

      expect(Object.keys(targets.get("packages/widgets") ?? {})).toStrictEqual([
        "conform",
      ]);
    });
  });

  describe("runValidation", () => {
    it("reports the difference between an instance and its template", async () => {
      const result = await service.runValidation({
        options,
        projectRoot: WIDGETS.root,
        workspaceRoot,
      });

      expect(result.ok).toBe(false);
      expect(result.report).toContain("gears.config.json");
      expect(infoSpy).toHaveBeenCalledWith(
        "👔 Validated conformetry instances",
        undefined,
        { ok: false },
      );
    });

    it("says a project with no instance had nothing checked", async () => {
      const result = await service.runValidation({
        options,
        projectRoot: EMPTY.root,
        workspaceRoot,
      });

      expect(result).toStrictEqual({
        ok: true,
        report: `No instances belong to ${EMPTY.name}, so nothing was checked.`,
      });
      expect(infoSpy).toHaveBeenCalledWith("🫙 Validated nothing", undefined, {
        project: EMPTY.name,
      });
    });
  });

  describe("runValidation of a project's instances", () => {
    it("reads the project's tags as inference does, from its manifests", async () => {
      const root = createTemporaryDirectory("nx-tags");

      writeFileTree(root, {
        "conformetry.config.json": JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["instances/*"], tags: ["kind:docs"] }],
              name: "a",
              templatePath: "templates/a",
            },
          ],
        }),
        "nx.json": JSON.stringify({
          plugins: [
            {
              options: { configurationPath: "other.json" },
              plugin: "@conformetry/nx",
            },
          ],
        }),
        "packages/a/instances/gears/gears.md": "",
        "packages/a/project.json": '{"name":"a","tags":["kind:docs"]}',
        "templates/a/{{nameKebabCase}}/{{nameKebabCase}}.md": "# Gears\n",
      });

      await expect(
        service.runValidation({
          options: { configurationPath: "conformetry.config.json" },
          projectRoot: "packages/a",
          workspaceRoot: root,
        }),
      ).resolves.toMatchObject({ ok: false });
    });
  });

  describe("runValidation for a target of Nx", () => {
    it("runs the target it infers, and refuses one whose cached pass would outlive a change", async () => {
      const targets = await service.inferTargets({
        options,
        projectConfigurationFiles: ["packages/widgets/project.json"],
        workspaceRoot,
      });
      const target = targets.get("packages/widgets")?.["conformetry-validate"];
      const run = async (
        overrides: Partial<TargetConfiguration>,
      ): Promise<unknown> =>
        service.runValidation({
          options,
          projectRoot: WIDGETS.root,
          target: { ...target, ...overrides },
          workspaceRoot,
        });

      await expect(run({})).resolves.toHaveProperty("report");
      await expect(run({ inputs: ["default"] })).rejects.toThrow(
        "nothing was checked",
      );
    });
  });

  describe("runValidation with a language filter", () => {
    it("passes the caller's languages through", async () => {
      const { report } = await service.runValidation({
        languageNames: ["json"],
        options,
        projectRoot: WIDGETS.root,
        workspaceRoot,
      });

      expect(typeof report).toBe("string");
    });
  });

  describe("runValidation with a threshold", () => {
    it.each([
      ["", "--threshold must not be empty"],
      [" ", "--threshold must not be empty"],
      ["lots", "between 0 and 1"],
      [1.5, "between 0 and 1"],
    ])("refuses %j", async (threshold, refusal) => {
      await expect(
        service.runValidation({
          options,
          projectRoot: WIDGETS.root,
          threshold,
          workspaceRoot,
        }),
      ).rejects.toThrow(refusal);
    });

    it("passes the caller's threshold through", async () => {
      const result = await service.runValidation({
        options,
        projectRoot: WIDGETS.root,
        threshold: 0,
        workspaceRoot,
      });

      // A threshold of 0 accepts any score, so the drifted instance passes
      // where the default threshold rejects it.
      expect(result.ok).toBe(true);
    });
  });

  describe("resolving options that are not an object", () => {
    it("falls back to the registration when the passed options are not an object", async () => {
      // Whatever a caller hands the plugin is `unknown`, so a non-object
      // value must fall back to the registration rather than being spread
      // onto it.
      const nxConfigurationPath = path.join(workspaceRoot, "nx.json");

      await writeFile(
        nxConfigurationPath,
        // Nx reads a registration holding comments, so this does too.
        `// Plugins\n${JSON.stringify({
          plugins: [
            {
              options: { configurationPath: options.configurationPath },
              plugin: "@conformetry/nx",
            },
          ],
        })}`,
        "utf8",
      );

      await expect(
        service.runValidation({
          options: "not-an-object",
          projectRoot: EMPTY.root,
          workspaceRoot,
        }),
      ).resolves.toMatchObject({ ok: true });
    });
  });

  describe("runGenerator", () => {
    it("renders the template into the tree without touching disk", async () => {
      const tree = createTree();

      tree.root = workspaceRoot;

      const generatedFilePaths = await service.runGenerator({
        generatorName: "widget",
        options: {
          ...options,
          directory: "packages/widgets/src/modules",
          name: "sprockets",
        },
        tree,
        workspaceRoot,
      });

      expect(generatedFilePaths).toHaveLength(1);
      expect(
        tree.read(
          "packages/widgets/src/modules/sprockets/sprockets.config.json",
          "utf8",
        ),
      ).toContain('"name": "sprockets"');
      expect(infoSpy).toHaveBeenCalledWith(
        "✨ Generated instance files",
        undefined,
        { count: 1, generator: "widget" },
      );
    });

    it("rejects a generator the configuration does not declare", async () => {
      await expect(
        service.runGenerator({
          generatorName: "nope",
          options,
          tree: createMock<Tree>({ root: workspaceRoot }),
          workspaceRoot,
        }),
      ).rejects.toThrow("Unknown conformetry generator: nope");
      expect(errorSpy).toHaveBeenCalledWith(
        "🚫 Rejected an unknown generator",
        undefined,
        { generator: "nope" },
      );
    });
  });

  describe("runGenerator with configured hooks", () => {
    let hooksOptions: { configurationPath: string };

    beforeAll(async () => {
      hooksOptions = {
        configurationPath: await writeHooksConfiguration(workspaceRoot),
      };
    });

    it("hands the runtime the hooks, the tree-backed adapter and the configuration directory", async () => {
      const runGeneratorSpy = vi.spyOn(
        GenerationService.prototype,
        "runGenerator",
      );
      const tree = createTree();

      tree.root = workspaceRoot;

      try {
        await service.runGenerator({
          generatorName: "widget",
          options: {
            ...hooksOptions,
            directory: "packages/widgets/src/modules",
            name: "cogs",
          },
          tree,
          workspaceRoot,
        });

        expect(runGeneratorSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            configurationDirectoryPath: workspaceRoot,
            definition: expect.objectContaining({
              hooks: {
                postGenerate: expect.any(Function) as unknown,
                preGenerate: expect.any(Function) as unknown,
              },
            }) as unknown,
            filesystem: expect.objectContaining({
              writeFile: expect.any(Function) as unknown,
            }) as unknown,
          }),
        );
      } finally {
        runGeneratorSpy.mockRestore();
      }
    });

    it("keeps a hook's write in the tree rather than on disk", async () => {
      const tree = createTree();

      tree.root = workspaceRoot;

      const generatedFilePaths = await service.runGenerator({
        generatorName: "widget",
        options: {
          ...hooksOptions,
          directory: "packages/widgets/src/modules",
          name: "bolts",
        },
        tree,
        workspaceRoot,
      });

      // The hook builds an absolute path; the tree-backed adapter is what
      // turns it into the workspace-relative path the tree records.
      expect(tree.read("receipts/bolts.log", "utf8")).toBe("stamped\n");
      expect(existsSync(path.join(workspaceRoot, "receipts/bolts.log"))).toBe(
        false,
      );
      expect(generatedFilePaths).toContain(
        path.join(workspaceRoot, "receipts/bolts.log"),
      );
    });

    it("leaves the tree untouched when a hook throws", async () => {
      const tree = createTree();

      tree.root = workspaceRoot;

      // `createTree` itself records a `.prettierrc`, so "untouched" means no
      // change beyond the ones the tree already held.
      const changesBefore = tree.listChanges();

      await expect(
        service.runGenerator({
          generatorName: "widget",
          options: {
            ...hooksOptions,
            directory: "packages/widgets/src/modules",
            name: "forbidden",
          },
          tree,
          workspaceRoot,
        }),
      ).rejects.toThrow("Refused the name forbidden");
      expect(tree.listChanges()).toStrictEqual(changesBefore);
    });
  });

  describe("failing fast on a stale setup", () => {
    it("refuses to run when the emitted plugin is out of date", async () => {
      const manifestPath = path.join(
        workspaceRoot,
        DEFAULT_OUTPUT_PATH,
        "generators.json",
      );
      const original = await readFile(manifestPath, "utf8");

      await writeFile(
        manifestPath,
        original.replace("widget", "widgets"),
        "utf8",
      );

      await expect(
        service.runValidation({
          options,
          projectRoot: WIDGETS.root,
          workspaceRoot,
        }),
      ).rejects.toThrow("Run `nx sync`");
      expect(warnSpy).toHaveBeenCalledWith(
        "🚫 Rejected a stale conformetry generator plugin",
        undefined,
        { filePath: path.join(DEFAULT_OUTPUT_PATH, "generators.json") },
      );

      await writeFile(manifestPath, original, "utf8");
    });

    it("refuses to run when a generator names a template that is gone", async () => {
      const configurationPath = path.join(workspaceRoot, "missing.config.json");

      await writeFile(
        configurationPath,
        JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["packages/*/src/modules/*"] }],
              name: "widget",
              templatePath: "templates/not-there",
            },
          ],
        }),
        "utf8",
      );

      await expect(
        service.runValidation({
          options: { configurationPath },
          projectRoot: WIDGETS.root,
          workspaceRoot,
        }),
      ).rejects.toThrow("which does not exist");
      expect(warnSpy).toHaveBeenCalledWith(
        "🚫 Rejected a generator with a missing template",
        undefined,
        { generator: "widget", templatePath: "templates/not-there" },
      );
    });

    it("refuses to run when an emitted file has been deleted from disk", async () => {
      // Missing entirely, rather than merely differing — the `existsSync`
      // check above `readFileSync` is what this exercises. The configuration
      // itself is untouched, so `generators.json` still matches and the
      // mismatch is only found once the loop reaches the deleted schema.
      const schemaPath = path.join(
        workspaceRoot,
        DEFAULT_OUTPUT_PATH,
        "src/schemas/widget.json",
      );
      const originalSchema = await readFile(schemaPath, "utf8");

      await rm(schemaPath);

      await expect(
        service.runValidation({
          options,
          projectRoot: WIDGETS.root,
          workspaceRoot,
        }),
      ).rejects.toThrow("Run `nx sync`");

      await writeFile(schemaPath, originalSchema, "utf8");
    });

    it("falls back to the path the workspace registered the plugin with", async () => {
      const registeredPath = path.join(workspaceRoot, "registered.config.json");

      await writeFile(
        registeredPath,
        JSON.stringify({
          generators: [
            {
              instances: [{ patterns: ["packages/*/src/modules/*"] }],
              name: "widget",
              templatePath: "templates/also-not-there",
            },
          ],
        }),
        "utf8",
      );
      // Nx hands an inferred target's executor no plugin options, so without
      // reading `nx.json` this would look for the conventional path instead.
      await writeFile(
        path.join(workspaceRoot, "nx.json"),
        JSON.stringify({
          plugins: [
            {
              options: { configurationPath: registeredPath },
              plugin: "@conformetry/nx",
            },
          ],
        }),
        "utf8",
      );

      await expect(
        service.runValidation({
          options: {},
          projectRoot: WIDGETS.root,
          workspaceRoot,
        }),
      ).rejects.toThrow("which does not exist");
    });

    it("refuses to run when nx.json does not name a configuration path", async () => {
      const bareRoot = createTemporaryDirectory("bare");

      await expect(
        service.runValidation({
          options: {},
          projectRoot: WIDGETS.root,
          workspaceRoot: bareRoot,
        }),
      ).rejects.toThrow(
        'the "configurationPath" option of the @conformetry/nx plugin in nx.json',
      );
    });
  });
});
