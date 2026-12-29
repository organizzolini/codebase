import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ConfigurationPathRequiredError,
  InvalidConfigurationError,
  UnknownConfigurationFileTypeError,
} from "@conformetry/interface";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  createFileTree,
  createTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationService } from "./configuration.service";
import { InputPromptingService } from "./modules/input-prompting/input-prompting.service";
import { InputSchemaService } from "./modules/input-schema/input-schema.service";
import { InputService } from "./modules/input/input.service";

import type { ConformetryConfiguration } from "@conformetry/interface";

const OPTION = { optionName: "--languages", value: "test" };

const TEMPLATE_CHOICES = [{ name: "nestjs-service-module" }];

/** Writes a JSON config holding whatever the caller passes. */
function writeConfiguration(configuration: unknown): string {
  return path.join(
    createFileTree(
      { "conformetry.config.json": JSON.stringify(configuration) },
      { label: "config" },
    ),
    "conformetry.config.json",
  );
}
/** Writes a TypeScript config whose default export is the given source. */
function writeTypescriptConfiguration(source: string): string {
  return path.join(
    createFileTree({ "conformetry.config.ts": source }, { label: "config-ts" }),
    "conformetry.config.ts",
  );
}

describe(ConfigurationService, () => {
  let service: ConfigurationService;
  let inputPromptingService: InputPromptingService;
  let inputSchemaService: InputSchemaService;
  let inputService: InputService;

  beforeAll(async () => {
    const built = await buildTestingModule(ConfigurationService, {
      mocks: [InputPromptingService, InputSchemaService, InputService],
    });

    service = built.instance;
    inputPromptingService = built.mock(InputPromptingService);
    inputSchemaService = built.mock(InputSchemaService);
    inputService = built.mock(InputService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationService, {
      mocks: [InputPromptingService, InputSchemaService, InputService],
    });

    expect(instance).toBeInstanceOf(ConfigurationService);
  });

  describe("facade delegation", () => {
    it("delegates isAtTerminal", () => {
      const result = true;
      vi.mocked(inputPromptingService.isAtTerminal).mockReturnValue(result);

      expect(service.isAtTerminal()).toBe(result);
      expect(inputPromptingService.isAtTerminal).toHaveBeenCalledWith();
    });

    it("delegates parseCommaDelimitedOption", () => {
      const result = ["test"];
      vi.mocked(inputService.parseCommaDelimitedOption).mockReturnValue(result);

      expect(service.parseCommaDelimitedOption(OPTION)).toBe(result);
      expect(inputService.parseCommaDelimitedOption).toHaveBeenCalledWith(
        OPTION,
      );
    });

    it("delegates parseRequiredOption", () => {
      const result = "test";
      vi.mocked(inputService.parseRequiredOption).mockReturnValue(result);

      expect(service.parseRequiredOption(OPTION)).toBe(result);
      expect(inputService.parseRequiredOption).toHaveBeenCalledWith(OPTION);
    });

    it("delegates parseThresholdOption", () => {
      const result = 1;
      vi.mocked(inputService.parseThresholdOption).mockReturnValue(result);

      expect(service.parseThresholdOption("test")).toBe(result);
      expect(inputService.parseThresholdOption).toHaveBeenCalledWith("test");
    });

    it("delegates promptForTemplate", async () => {
      const result = "test";
      vi.mocked(inputPromptingService.promptForTemplate).mockResolvedValue(
        result,
      );

      await expect(service.promptForTemplate(TEMPLATE_CHOICES)).resolves.toBe(
        result,
      );
      expect(inputPromptingService.promptForTemplate).toHaveBeenCalledWith(
        TEMPLATE_CHOICES,
      );
    });

    it("delegates promptForTemplates", async () => {
      const result = ["test"];
      vi.mocked(inputPromptingService.promptForTemplates).mockResolvedValue(
        result,
      );

      await expect(service.promptForTemplates(TEMPLATE_CHOICES)).resolves.toBe(
        result,
      );
      expect(inputPromptingService.promptForTemplates).toHaveBeenCalledWith(
        TEMPLATE_CHOICES,
      );
    });

    it("delegates describeInputs", () => {
      const result = { optionalNames: [], properties: {}, requiredNames: [] };
      vi.mocked(inputSchemaService.describeInputs).mockReturnValue(result);

      expect(service.describeInputs({})).toBe(result);
      expect(inputSchemaService.describeInputs).toHaveBeenCalledWith({});
    });

    it("delegates resolveGeneratorInputs", async () => {
      const args = { rawArguments: ["--name=gears"], schema: {} };
      const result = { name: "gears" };
      vi.mocked(inputService.resolveGeneratorInputs).mockResolvedValue(result);

      await expect(service.resolveGeneratorInputs(args)).resolves.toBe(result);
      expect(inputService.resolveGeneratorInputs).toHaveBeenCalledWith(args);
    });
  });

  it("loads the workspace configuration", async () => {
    const configuration = await service.loadConformetryConfiguration(
      fileURLToPath(
        new URL(
          "../../../../../../../configuration/ic-suite/conformetry.config.ts",
          import.meta.url,
        ),
      ),
    );

    expect(
      configuration.generators.map((generator) => generator.name),
    ).toStrictEqual(
      expect.arrayContaining([
        "react-component-file",
        "react-component-folder",
        "react-hook-file",
        "react-hook-folder",
      ]),
    );
  });

  describe("resolveConfigurationPath", () => {
    it("returns an absolute path unchanged", () => {
      const configurationPath = writeConfiguration({ generators: [] });

      expect(service.resolveConfigurationPath(configurationPath)).toBe(
        configurationPath,
      );
    });

    it("resolves a relative path against the cwd only, never the workspace root", () => {
      expect(
        service.resolveConfigurationPath(
          "configuration/ic-suite/conformetry.config.ts",
        ),
      ).toBe(path.resolve("configuration/ic-suite/conformetry.config.ts"));
    });
  });

  it("throws a typed error for an unsupported extension", async () => {
    await expect(
      service.loadConformetryConfiguration("configuration/nope.yaml"),
    ).rejects.toBeInstanceOf(UnknownConfigurationFileTypeError);
  });

  it("keeps the configured template path", async () => {
    const configurationPath = writeConfiguration({
      generators: [
        { name: "example", templatePath: "custom/templates/example" },
      ],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.templatePath).toBe(
      "custom/templates/example",
    );
  });

  it("keeps a generator's declared threshold", async () => {
    const configurationPath = writeConfiguration({
      generators: [
        { name: "example", templatePath: "templates/example", threshold: 0.9 },
      ],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.threshold).toBe(0.9);
  });

  it("keeps an instance group's declared threshold", async () => {
    const configurationPath = writeConfiguration({
      generators: [
        {
          instances: [{ patterns: ["src/modules/*"], threshold: 0.75 }],
          name: "example",
          templatePath: "templates/example",
        },
      ],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.instances[0]?.threshold).toBe(0.75);
  });

  it("leaves an undeclared threshold unset rather than defaulting it", async () => {
    const configurationPath = writeConfiguration({
      generators: [{ name: "example", templatePath: "templates/example" }],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    // Stamping every generator with 1 here would make the generator level
    // always beat a run-level `--threshold`, leaving that flag inert.
    expect(configuration.generators[0]?.threshold).toBeUndefined();
  });

  it("rejects a threshold outside the 0-to-1 range", async () => {
    const configurationPath = writeConfiguration({
      generators: [
        { name: "example", templatePath: "templates/example", threshold: 90 },
      ],
    });

    await expect(
      service.loadConformetryConfiguration(configurationPath),
    ).rejects.toThrow(/threshold/i);
  });

  describe("the python command", () => {
    it("keeps the command a configuration sets", async () => {
      const configurationPath = writeConfiguration({
        generators: [],
        python: { command: "uv run python" },
      });

      await expect(
        service.loadConformetryConfiguration(configurationPath),
      ).resolves.toStrictEqual({
        generators: [],
        python: { command: "uv run python" },
      });
    });

    it("refuses a blank command, and a key it does not know", async () => {
      await expect(
        service.loadConformetryConfiguration(
          writeConfiguration({ generators: [], python: { command: " " } }),
        ),
      ).rejects.toThrow("command");
      await expect(
        service.loadConformetryConfiguration(
          writeConfiguration({ generators: [], python: { path: "x" } }),
        ),
      ).rejects.toThrow("path");
    });
  });

  it("defaults inputs and instances to empty", async () => {
    const configurationPath = writeConfiguration({
      generators: [{ name: "example", templatePath: "templates/example" }],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.inputs).toStrictEqual({});
    expect(configuration.generators[0]?.instances).toStrictEqual([]);
  });

  it("keeps instance globs, substitutions, and tags", async () => {
    const configurationPath = writeConfiguration({
      generators: [
        {
          instances: [
            {
              patterns: ["packages/*/src/modules/*"],
              substitutions: { type: "packages" },
              tags: ["type:package"],
            },
          ],
          name: "example",
          templatePath: "templates/example",
        },
      ],
    });

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.instances[0]).toStrictEqual({
      patterns: ["packages/*/src/modules/*"],
      substitutions: { type: "packages" },
      tags: ["type:package"],
    });
  });

  it("gives up on the workspace search outside any workspace", async () => {
    const originalCwd = process.cwd();
    const outside = createTemporaryDirectory("outside");

    process.chdir(outside);

    try {
      // Walks to the filesystem root without finding a workspace manifest.
      await expect(
        service.loadConformetryConfiguration("nowhere/conformetry.config.json"),
      ).rejects.toThrow("ENOENT");
    } finally {
      process.chdir(originalCwd);
    }
  });

  it("refuses a module that exports nothing usable", async () => {
    const directory = createFileTree(
      { "conformetry.config.mjs": "export default 42;\n" },
      { label: "config" },
    );
    const configurationPath = path.join(directory, "conformetry.config.mjs");

    await expect(
      service.loadConformetryConfiguration(configurationPath),
    ).rejects.toThrow("expected object");
  });

  // An Nx daemon loads the same configuration again after every edit.
  it("sees an edit to a configuration, and to a file it imports", async () => {
    const read = async (version: number): Promise<string[]> => {
      writeFileTree(directory, {
        "conformetry.config.ts": `import { template } from "./gen/list";
export default { generators: [{ name: "name-${version}", templatePath: template }] };`,
        "gen/list.ts": `export const template = "template-${version}";`,
      });

      const { generators } = await service.loadConformetryConfiguration(
        path.join(directory, "conformetry.config.ts"),
      );

      return generators.flatMap(({ name, templatePath }) => [
        name,
        templatePath,
      ]);
    };
    const directory = createTemporaryDirectory("config-edits");

    await expect(read(1)).resolves.toStrictEqual(["name-1", "template-1"]);
    await expect(read(2)).resolves.toStrictEqual(["name-2", "template-2"]);
  });

  it.each([
    ["JSON", () => writeConfiguration([])],
    ["TypeScript", () => writeTypescriptConfiguration("export default [];")],
  ])(
    "says what to write in place of an array in %s, naming the file",
    async (_case, write) => {
      const configurationPath = write();
      const loading = service.loadConformetryConfiguration(configurationPath);

      await expect(loading).rejects.toThrow(`${configurationPath}: `);
      await expect(loading).rejects.toThrow(
        "The configuration is an array. Put its generators under a key: { generators: [ … ] }.",
      );
    },
  );

  it.each([
    ["does not parse", "{", "JSON"],
    ["breaks the schema", '{"generators":[{"name":"a"}]}', "templatePath"],
  ])("names a file that %s", async (_case, content, reason) => {
    const configurationPath = path.join(
      createFileTree({ "a.config.json": content }, { label: "config" }),
      "a.config.json",
    );
    const loading = service.loadConformetryConfiguration(configurationPath);

    await expect(loading).rejects.toThrow(InvalidConfigurationError);
    await expect(loading).rejects.toThrow(`${configurationPath}: `);
    await expect(loading).rejects.toThrow(reason);
  });

  it("reads a module whose default export holds the generators", async () => {
    const directory = createFileTree(
      {
        "conformetry.config.mjs":
          'export default { generators: [{ name: "example", templatePath: "templates/example" }] };\n',
      },
      { label: "config" },
    );
    const configurationPath = path.join(directory, "conformetry.config.mjs");

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.name).toBe("example");
  });

  it("unwraps a default export that is itself nested one level deeper", async () => {
    // Mirrors a CommonJS/ESM interop shape where the resolved default export
    // is itself an object carrying a further `default` field.
    const directory = createFileTree(
      {
        "conformetry.config.mjs":
          'export default { default: { generators: [{ name: "example", templatePath: "templates/example" }] } };\n',
      },
      { label: "config" },
    );
    const configurationPath = path.join(directory, "conformetry.config.mjs");

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.name).toBe("example");
  });

  it("reads a JSONC configuration, comments and all", async () => {
    const directory = createFileTree(
      {
        "conformetry.config.jsonc":
          '// the workspace generators\n{ "generators": [{ "name": "example", "templatePath": "t" }] }\n',
      },
      { label: "config" },
    );
    const configurationPath = path.join(directory, "conformetry.config.jsonc");

    const configuration =
      await service.loadConformetryConfiguration(configurationPath);

    expect(configuration.generators[0]?.templatePath).toBe("t");
  });

  it("rejects a generator missing its name rather than validating nothing", async () => {
    const configurationPath = writeConfiguration({
      generators: [{ templatePath: "templates/example" }],
    });

    await expect(
      service.loadConformetryConfiguration(configurationPath),
    ).rejects.toThrow("name");
  });

  it("rejects a generator missing its template path", async () => {
    const configurationPath = writeConfiguration({
      generators: [{ name: "example" }],
    });

    await expect(
      service.loadConformetryConfiguration(configurationPath),
    ).rejects.toThrow("templatePath");
  });

  describe("typeScript configuration files", () => {
    it("reads a configuration exported from a module", async () => {
      const configurationPath = writeTypescriptConfiguration(
        `export default { generators: [
          {
            inputs: {},
            instances: [{ patterns: ["packages/*"] }],
            name: "widget",
            templatePath: "configuration/templates/widget",
          },
        ] };
`,
      );

      const configuration =
        await service.loadConformetryConfiguration(configurationPath);

      expect(configuration.generators[0]?.name).toBe("widget");
    });
  });

  describe("generator hooks", () => {
    /** Loads a TypeScript config whose one generator carries the given hooks. */
    async function loadWithHooks(
      hooks: string,
    ): Promise<ConformetryConfiguration> {
      const configurationPath = writeTypescriptConfiguration(
        `export default { generators: [
          {
            hooks: ${hooks},
            name: "widget",
            templatePath: "configuration/templates/widget",
          },
        ] };
`,
      );

      return service.loadConformetryConfiguration(configurationPath);
    }

    it("keeps both hooks a generator declares as functions", async () => {
      const configuration = await loadWithHooks(
        "{ postGenerate: () => undefined, preGenerate: async () => undefined }",
      );

      expect(configuration.generators[0]?.hooks?.postGenerate).toBeTypeOf(
        "function",
      );
      expect(configuration.generators[0]?.hooks?.preGenerate).toBeTypeOf(
        "function",
      );
    });

    it("keeps a single hook without inventing the other", async () => {
      const configuration = await loadWithHooks("{ preGenerate: () => {} }");

      expect(configuration.generators[0]?.hooks?.preGenerate).toBeTypeOf(
        "function",
      );
      expect(configuration.generators[0]?.hooks?.postGenerate).toBeUndefined();
    });

    it("refuses a hook that is not a function, naming the hook", async () => {
      await expect(loadWithHooks('{ preGenerate: "rm -rf" }')).rejects.toThrow(
        /preGenerate.*must be a function/s,
      );
    });

    it("refuses a key under hooks that the schema does not know", async () => {
      await expect(
        loadWithHooks("{ afterGenerate: () => undefined }"),
      ).rejects.toThrow("afterGenerate");
    });

    it("leaves a generator with no hooks without a hooks entry", async () => {
      const configurationPath = writeConfiguration({
        generators: [{ name: "example", templatePath: "templates/example" }],
      });

      const configuration =
        await service.loadConformetryConfiguration(configurationPath);

      expect(configuration.generators[0]).not.toHaveProperty("hooks");
    });
  });

  describe("requireConfigurationPath", () => {
    const surface = "the --config flag";

    it("returns the path it was given, trimmed", () => {
      expect(
        service.requireConfigurationPath("  a/conformetry.config.ts ", surface),
      ).toBe("a/conformetry.config.ts");
    });

    it.each([
      ["absent", undefined],
      ["empty", ""],
      ["blank", "   "],
    ])("refuses a path that is %s", (_description, value) => {
      expect(() => service.requireConfigurationPath(value, surface)).toThrow(
        ConfigurationPathRequiredError,
      );
    });

    it("names the surface the caller passed", () => {
      expect(() =>
        service.requireConfigurationPath(undefined, "the nope option"),
      ).toThrow(
        /A conformetry configuration path is required, but the nope option is missing or blank\. No default file is assumed/,
      );
    });

    it("carries the surface on the error", () => {
      let caught: unknown;

      try {
        service.requireConfigurationPath(undefined, surface);
      } catch (error) {
        caught = error;
      }

      expect(caught).toMatchObject({
        name: "ConfigurationPathRequiredError",
        surface,
      });
    });
  });

  describe("refusals", () => {
    /** Writes a config and returns the promise of loading it. */
    async function load(
      definitions: unknown[],
    ): Promise<ConformetryConfiguration> {
      const configurationPath = writeConfiguration({ generators: definitions });

      return service.loadConformetryConfiguration(configurationPath);
    }

    it.each([
      [
        "two generators of the same name",
        [
          { name: "widget", templatePath: "t/1" },
          { name: "widget", templatePath: "t/2" },
        ],
        "name of more than one generator",
      ],
      [
        "a template shared by two generators",
        [
          { name: "widget", templatePath: "t/1" },
          { name: "gadget", templatePath: "t/1" },
        ],
        "template of more than one generator",
      ],
      [
        "a name that would escape the emitted plugin",
        [{ name: "../escape", templatePath: "t/1" }],
        "cannot contain a path separator",
      ],
      [
        "a generator named after the all-templates sentinel",
        [{ name: "all", templatePath: "t/1" }],
        "reserved: `validate --templates all`",
      ],
    ])("refuses %s", async (_description, definitions, message) => {
      // A host resolves the first match, so a collision shadows silently
      // rather than erroring where it is used.
      await expect(load(definitions)).rejects.toThrow(message);
    });

    it("refuses a generator declaring a field the schema does not know", async () => {
      // Generator aliases were removed outright. The schema is strict so a
      // workspace still declaring one is told, rather than having the key
      // stripped and believing it still resolves.
      await expect(
        load([{ aliases: ["w"], name: "widget", templatePath: "t/1" }]),
      ).rejects.toThrow("aliases");
    });
  });
});
