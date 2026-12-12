import { mkdir } from "node:fs/promises";
import path from "node:path";

import { ConfigurationService, InputError } from "@conformetry/configuration";
import { GenerationService, ParentModule } from "@conformetry/generation";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerateCommand } from "./generate.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { ConformetryConfiguration } from "@conformetry/configuration";
import type { GeneratorHook } from "@conformetry/core";

const CONFIGURATION_PATH = "configuration/ic-suite/conformetry.config.ts";

const CONFIGURATION: ConformetryConfiguration = [
  {
    inputs: { name: { type: "string" } },
    instances: [],
    name: "widget",
    templatePath: "configuration/templates/widget",
  },
];

/**
 * Dependencies are mocked here; that the real graph wires is proven by
 * `main.integration.test.ts`, which compiles the whole application.
 */
describe(GenerateCommand, () => {
  let command: GenerateCommand;
  let configurationService: ConfigurationService;
  let generationService: GenerationService;
  let commandLogger: BuiltTestingModule<GenerateCommand>["logger"];

  let readExitCode: ReturnType<typeof captureExitCode>;

  const readScopeRoot = useTemporaryDirectory("generate-command-parent");

  beforeAll(async () => {
    const built = await buildTestingModule(GenerateCommand, {
      imports: [ParentModule],
      mocks: [ConfigurationService, GenerationService],
    });

    command = built.instance;
    configurationService = built.mock(ConfigurationService);
    generationService = built.mock(GenerationService);
    commandLogger = built.logger;
  });

  // The shared setup clears every mock before each test, so the return values
  // are re-applied here rather than alongside the module.
  beforeEach(() => {
    readExitCode = captureExitCode();
    vi.mocked(configurationService.resolveConfigurationPath).mockImplementation(
      (configurationPath: string) => `/workspace/${configurationPath}`,
    );
    vi.mocked(
      configurationService.loadConformetryConfiguration,
    ).mockResolvedValue(CONFIGURATION);
    vi.mocked(configurationService.describeInputs).mockImplementation(
      (inputs) => ({
        optionalNames: Object.entries(inputs)
          .filter(([, definition]) => definition["optional"] === true)
          .map(([name]) => name),
        properties: Object.fromEntries(
          Object.entries(inputs).map(
            ([name, { optional: _marker, ...rest }]) => [name, rest],
          ),
        ),
        requiredNames: Object.entries(inputs)
          .filter(([, definition]) => definition["optional"] !== true)
          .map(([name]) => name),
      }),
    );
    vi.mocked(configurationService.resolveGeneratorInputs).mockResolvedValue({
      name: "my-widget",
    });
    vi.mocked(generationService.runGenerator).mockResolvedValue({
      generatedFilePaths: ["/w/generated/widget/my-widget.ts"],
      outputDirectoryPath: "/w/generated/widget",
    });
    vi.mocked(configurationService.isAtTerminal).mockReturnValue(false);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GenerateCommand, {
      imports: [ParentModule],
      mocks: [ConfigurationService, GenerationService],
    });

    expect(instance).toBeInstanceOf(GenerateCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(GenerateCommand, {
      imports: [ParentModule],
      mocks: [ConfigurationService, GenerationService],
    });
  });

  describe("run", () => {
    it("renders the named template and reports what it wrote", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: {
            name: "widget",
            templateDirectoryPath: "configuration/templates/widget",
          },
        }),
      );
      expect(generationService.runGenerator).toHaveBeenCalledTimes(1);
    });

    it("hands the runtime the absolute directory of the resolved configuration", async () => {
      // The resolution is the service's, so the command takes the directory
      // from what it returns rather than from the flag.
      vi.mocked(configurationService.resolveConfigurationPath).mockReturnValue(
        "/workspace/configuration/conformetry.config.ts",
      );

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(
        configurationService.resolveConfigurationPath,
      ).toHaveBeenCalledWith(CONFIGURATION_PATH);
      expect(
        configurationService.loadConformetryConfiguration,
      ).toHaveBeenCalledWith("/workspace/configuration/conformetry.config.ts");
      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          configurationDirectoryPath: "/workspace/configuration",
        }),
      );
    });

    it("forwards the hooks a generator declares to the runtime", async () => {
      const hooks = {
        postGenerate: vi.fn<GeneratorHook>(),
        preGenerate: vi.fn<GeneratorHook>(),
      };

      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue([
        {
          hooks,
          inputs: { name: { type: "string" } },
          instances: [],
          name: "widget",
          templatePath: "configuration/templates/widget",
        },
      ]);

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: {
            hooks,
            name: "widget",
            templateDirectoryPath: "configuration/templates/widget",
          },
        }),
      );
    });

    it("writes into the directory the caller named", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({ instancePath: "/tmp/out" }),
      );
    });

    it("writes into the folder beneath the parent, searched for under the directory", async () => {
      const scope = path.join(readScopeRoot(), "hooks");

      await mkdir(path.join(scope, "use-query-strip"), { recursive: true });
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: scope,
        parent: "use-query-strip",
        template: "widget",
      });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          instancePath: path.join(scope, "use-query-strip/hooks"),
        }),
      );
    });

    it("refuses a run that names no directory, before asking for inputs", async () => {
      await command.run([], { config: CONFIGURATION_PATH, template: "widget" });

      expect(readExitCode()).toBe(1);
      expect(generationService.runGenerator).not.toHaveBeenCalled();
      expect(
        configurationService.resolveGeneratorInputs,
      ).not.toHaveBeenCalled();
    });

    it("reads the configuration path the caller named", async () => {
      await command.run([], {
        config: "custom/conformetry.config.ts",
        template: "widget",
      });

      expect(
        configurationService.loadConformetryConfiguration,
      ).toHaveBeenCalledWith("/workspace/custom/conformetry.config.ts");
    });

    it("names the available templates when asked for an unknown one", async () => {
      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "nope" }),
      ).rejects.toThrow('Unknown template "nope". Available: widget');
    });

    it("logs a debug entry marker naming the template", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(commandLogger.debug).toHaveBeenCalledWith(
        "🏗 Generating a conformetry instance",
        undefined,
        { template: "widget" },
      );
    });

    it("logs and rejects an unknown template", async () => {
      await expect(
        command.run([], { config: CONFIGURATION_PATH, template: "nope" }),
      ).rejects.toThrow('Unknown template "nope"');

      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected an unknown template",
        undefined,
        { template: "nope" },
      );
    });

    // The command decides nothing about prompting any more — no flag, no TTY
    // read, no CI check. It hands over the arguments and the schema, and the
    // input service refuses on its own where nobody can be asked.
    it("asks for the generator's inputs without deciding whether to prompt", async () => {
      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      // An exact object rather than `objectContaining`: the point is that
      // nothing else — no `promptWhenMissing` — is passed alongside these two.
      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: expect.any(Array) as string[],
        schema: {
          properties: { name: { type: "string" } },
          required: ["name"],
        },
      });
    });

    it("reports a required input nobody could be asked for as a refused command line", async () => {
      vi.mocked(configurationService.resolveGeneratorInputs).mockRejectedValue(
        new InputError(
          "name is required, and stdin is not a terminal so it cannot be asked for. Pass --name.",
        ),
      );

      // Reported rather than thrown: nothing was generated, and the reader's
      // next move is to pass the flag it named.
      await expect(
        command.run([], {
          config: CONFIGURATION_PATH,
          directory: "/tmp/out",
          template: "widget",
        }),
      ).resolves.toBeUndefined();
      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: expect.stringContaining("--name") as string },
      );
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });

    it("lets a failure that is not a refused command line propagate", async () => {
      vi.mocked(generationService.runGenerator).mockRejectedValue(
        new Error("Rendering failed."),
      );

      await expect(
        command.run([], {
          config: CONFIGURATION_PATH,
          directory: "/tmp/out",
          template: "widget",
        }),
      ).rejects.toThrow("Rendering failed.");
    });
  });

  describe("template selection", () => {
    // Supplying a value is itself how a caller opts out of being asked, so a
    // named template must not reach the picker even at a terminal.
    it("never prompts when the caller named a template", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(configurationService.promptForTemplate).not.toHaveBeenCalled();
      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: expect.objectContaining({ name: "widget" }) as unknown,
        }),
      );
    });

    it("offers the configured templates when none was named", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplate).mockResolvedValue(
        "widget",
      );

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
      });

      // The loaded configuration itself, not a mapping of it: the picker can
      // then never disagree with what this command would actually run.
      expect(configurationService.promptForTemplate).toHaveBeenCalledWith(
        CONFIGURATION,
      );
      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: expect.objectContaining({ name: "widget" }) as unknown,
        }),
      );
    });

    // A prompt nobody can answer is what once let this command exit 0 having
    // generated nothing, so the names go in the message instead.
    it("names the available templates when nobody can be asked", async () => {
      await command.run([], { config: CONFIGURATION_PATH });

      expect(readExitCode()).toBe(1);
      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected the command line",
        undefined,
        { reason: expect.stringContaining("Available: widget") as string },
      );
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });

    // `allowUnknownOptions` is on, so commander accepts `--generator` instead
    // of rejecting it. Left alone it would be read as an input nothing
    // declares and quietly dropped, which is exactly the "appears to work"
    // the rename set out to avoid.
    it.each(["--generator", "--generator=widget"])(
      "refuses %s rather than ignoring it",
      async (argument) => {
        await expect(
          command.run([argument], { config: CONFIGURATION_PATH }),
        ).rejects.toThrow("--generator was removed. Pass --template instead");
        expect(generationService.runGenerator).not.toHaveBeenCalled();
      },
    );

    it("logs the removed option it refused", async () => {
      await expect(
        command.run(["--generator"], { config: CONFIGURATION_PATH }),
      ).rejects.toThrow("--generator was removed");

      expect(commandLogger.error).toHaveBeenCalledWith(
        "🚫 Rejected a removed option",
        undefined,
        { option: "--generator" },
      );
    });

    it("refuses a cancelled picker rather than generating nothing", async () => {
      vi.mocked(configurationService.isAtTerminal).mockReturnValue(true);
      vi.mocked(configurationService.promptForTemplate).mockResolvedValue(
        undefined,
      );

      await command.run([], { config: CONFIGURATION_PATH });

      expect(readExitCode()).toBe(1);
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });
  });

  describe("option parsing", () => {
    it("hands the --config value to the configuration layer's requirement", () => {
      vi.mocked(configurationService.requireConfigurationPath).mockReturnValue(
        "a.ts",
      );

      expect(command.parseConfig(" a.ts ")).toBe("a.ts");
      expect(
        configurationService.requireConfigurationPath,
      ).toHaveBeenCalledWith(" a.ts ", "the --config flag");
    });

    it("parses each option through the input service", () => {
      expect(command.parseConfig("path")).toBeDefined();
      expect(command.parseDirectory("dir")).toBeDefined();
      expect(command.parseParent("use-query-strip")).toBeDefined();
      expect(command.parseTemplate("widget")).toBeDefined();
    });
  });

  describe("required inputs", () => {
    // What `conformetry-nx` tells Nx about the same generators: an input is
    // required unless its definition marks it optional.
    it("declares every configured input required", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue([
        {
          inputs: {
            description: { type: "string" },
            name: { type: "string" },
          },
          instances: [],
          name: "widget",
          templatePath: "configuration/templates/widget",
        },
      ]);

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: expect.any(Array) as string[],
        schema: {
          properties: {
            description: { type: "string" },
            name: { type: "string" },
          },
          required: ["description", "name"],
        },
      });
    });

    it("leaves an optional input out of required, and omitting it is valid", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue([
        {
          inputs: {
            name: { type: "string" },
            parent: { optional: true, type: "string" },
          },
          instances: [],
          name: "widget",
          templatePath: "configuration/templates/widget",
        },
      ]);

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: expect.any(Array) as string[],
        schema: {
          properties: {
            name: { type: "string" },
            parent: { type: "string" },
          },
          required: ["name"],
        },
      });
      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({ optionalInputNames: ["parent"] }),
      );
    });

    it("declares nothing required for a generator taking no inputs", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue([
        {
          inputs: {},
          instances: [],
          name: "widget",
          templatePath: "configuration/templates/widget",
        },
      ]);

      await command.run([], {
        config: CONFIGURATION_PATH,
        directory: "/tmp/out",
        template: "widget",
      });

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: expect.any(Array) as string[],
        schema: { properties: {}, required: [] },
      });
    });
  });
});
