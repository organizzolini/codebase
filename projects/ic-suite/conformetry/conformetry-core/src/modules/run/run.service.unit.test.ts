import { mkdir } from "node:fs/promises";
import path from "node:path";

import { ConfigurationService } from "@conformetry/input";
import { InputError } from "@conformetry/interface";
import { InventoryService, ReportingService } from "@conformetry/output";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { useTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerationService } from "../generation/generation.service";
import { ParentService } from "../generation/modules/parent/parent.service";
import { InstanceDiscoveryService } from "../instance-discovery/instance-discovery.service";
import { TemplateDiscoveryService } from "../template-discovery/template-discovery.service";
import { ValidationService } from "../validation/validation.service";

import { RunSelectionService } from "./run-selection.service";
import { RunService } from "./run.service";

import type { FormatterAdapter } from "../generation/generation.types";
import type { Instance } from "../instance-discovery/instance-discovery.types";
import type { TemplateDefinition } from "../template-discovery/template-discovery.types";
import type { RunValidationResult } from "../validation/validation.types";
import type { EmptySelection, RejectedRun, ValidatedRun } from "./run.types";
import type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
  FileSystemAdapter,
  GeneratorHook,
  InventoriedInstance,
  InventoriedTemplate,
} from "@conformetry/interface";

const WORKING_DIRECTORY = "/w";

const CONFIGURATION_PATH = "/w/configuration/conformetry.config.ts";

const WIDGET_DEFINITION: ConformetryGeneratorDefinition = {
  inputs: { name: { type: "string" } },
  instances: [{ patterns: ["packages/*/src/modules/*"] }],
  name: "widget",
  templatePath: "configuration/templates/widget",
};

const CONFIGURATION: ConformetryConfiguration = {
  generators: [WIDGET_DEFINITION],
};

const INSTANCE: Instance = {
  name: "gears",
  path: "/w/packages/widgets/src/modules",
};

const TEMPLATE: TemplateDefinition = {
  directoryPath: "/w/configuration/templates/widget",
  filePaths: [],
  name: "widget",
};

const PASSED: RunValidationResult = {
  checkedPaths: [],
  comparedCount: 1,
  fileResults: [],
  ok: true,
  scores: [],
  total: { failedWeight: 0, score: 1, totalWeight: 0 },
  unmatched: [],
};

const FAILED: RunValidationResult = {
  checkedPaths: ["/w/gears"],
  comparedCount: 1,
  fileResults: [],
  ok: false,
  scores: [
    {
      failedWeight: 1,
      instancePath: "/w/gears",
      ok: false,
      score: 0.75,
      templateName: "widget",
      threshold: 1,
      totalWeight: 4,
    },
  ],
  total: { failedWeight: 1, score: 0.75, totalWeight: 4 },
  unmatched: [],
};

const GEARS: InventoriedInstance = {
  path: path.join(WORKING_DIRECTORY, "packages/widgets/src/modules/gears"),
  templates: [
    {
      matchedFileCount: 5,
      matchRatio: 1,
      name: "widget",
      templateFileCount: 5,
    },
  ],
};

const WIDGET: InventoriedTemplate = {
  description: "A widget module",
  instances: [
    {
      matchedFileCount: 5,
      matchRatio: 1,
      name: GEARS.path,
      templateFileCount: 5,
    },
  ],
  name: "widget",
  templatePath: "configuration/templates/widget",
};

const commandLineRejection = (reason: string): RejectedRun => ({
  kind: "rejected",
  rejection: { kind: "command-line", reasons: [reason] },
});

const configurationRejection = (reason: string): RejectedRun => ({
  kind: "rejected",
  rejection: {
    kind: "configuration",
    reasons: [reason],
  },
});

const listingOf = (outcome: RejectedRun | string): string =>
  typeof outcome === "string" ? outcome : outcome.rejection.reasons.join(" ");

/**
 * Collaborators are mocked; the listing renderer is provided real, being pure
 * string formatting, so every listing assertion checks what a caller sees.
 */
describe(RunService, () => {
  let service: RunService;
  let configurationService: ConfigurationService;
  let generationService: GenerationService;
  let instanceDiscoveryService: InstanceDiscoveryService;
  let reportingService: ReportingService;
  let runSelectionService: RunSelectionService;
  let templateDiscoveryService: TemplateDiscoveryService;
  let validationService: ValidationService;

  beforeAll(async () => {
    const built = await buildTestingModule(RunService, {
      mocks: [
        ConfigurationService,
        GenerationService,
        InstanceDiscoveryService,
        ReportingService,
        RunSelectionService,
        TemplateDiscoveryService,
        ValidationService,
      ],
      providers: [InventoryService, ParentService],
    });

    service = built.instance;
    configurationService = built.mock(ConfigurationService);
    generationService = built.mock(GenerationService);
    instanceDiscoveryService = built.mock(InstanceDiscoveryService);
    reportingService = built.mock(ReportingService);
    runSelectionService = built.mock(RunSelectionService);
    templateDiscoveryService = built.mock(TemplateDiscoveryService);
    validationService = built.mock(ValidationService);
  });

  // The shared setup clears every mock before each test, so the return values
  // are re-applied here rather than alongside the module.
  beforeEach(() => {
    vi.mocked(
      configurationService.loadConformetryConfiguration,
    ).mockResolvedValue(CONFIGURATION);
    vi.mocked(configurationService.resolveConfigurationPath).mockImplementation(
      (configurationPath: string) => `/w/${configurationPath}`,
    );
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
    vi.mocked(templateDiscoveryService.collectTemplates).mockReturnValue([
      TEMPLATE,
    ]);
    vi.mocked(validationService.validate).mockReturnValue(PASSED);
    vi.mocked(reportingService.formatReport).mockReturnValue("the report");
    vi.mocked(reportingService.formatPercentage).mockImplementation(
      (score) => `${String(score * 100)}%`,
    );
    vi.mocked(runSelectionService.selectTemplates).mockResolvedValue(undefined);
    vi.mocked(runSelectionService.selectInstances).mockReturnValue([INSTANCE]);
    vi.mocked(runSelectionService.resolveTemplateName).mockResolvedValue(
      "widget",
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunService, {
      mocks: [
        ConfigurationService,
        GenerationService,
        InstanceDiscoveryService,
        ReportingService,
        RunSelectionService,
        TemplateDiscoveryService,
        ValidationService,
      ],
      providers: [InventoryService, ParentService],
    });

    expect(instance).toBeInstanceOf(RunService);
  });

  describe("validate", () => {
    const run = {
      configurationPath: "custom/conformetry.config.ts",
      workingDirectory: WORKING_DIRECTORY,
    };

    it("validates the selected instances and reports the outcome", async () => {
      await expect(service.validate(run)).resolves.toStrictEqual({
        checkedCount: 0,
        failed: false,
        failedCount: 0,
        failureMessage: undefined,
        kind: "validated",
        report: "the report",
        unmatchedCount: 0,
      });
      expect(validationService.validate).toHaveBeenCalledWith({
        instances: [INSTANCE],
        python: { workingDirectory: WORKING_DIRECTORY },
        templates: [TEMPLATE],
      });
    });

    it("runs Python by the configured command, in the workspace", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue({
        ...CONFIGURATION,
        python: { command: "uv run python" },
      });

      await service.validate(run);

      expect(validationService.validate).toHaveBeenCalledWith(
        expect.objectContaining({
          python: {
            command: "uv run python",
            workingDirectory: WORKING_DIRECTORY,
          },
        }),
      );
    });

    it("reads the configuration path the caller named", async () => {
      await service.validate(run);

      expect(
        configurationService.loadConformetryConfiguration,
      ).toHaveBeenCalledWith("custom/conformetry.config.ts");
    });

    it("hands the narrowing flags to selection", async () => {
      await service.validate({
        ...run,
        instanceGlobs: ["tools/*"],
        templateNames: ["widget"],
      });

      expect(runSelectionService.selectTemplates).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        templateNames: ["widget"],
      });
      expect(runSelectionService.selectInstances).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        instanceGlobs: ["tools/*"],
        selectedTemplates: undefined,
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("measures against only the selected templates", async () => {
      vi.mocked(runSelectionService.selectTemplates).mockResolvedValue(
        CONFIGURATION,
      );

      await service.validate({ ...run, templateNames: ["widget"] });

      expect(templateDiscoveryService.collectTemplates).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("passes a run-level threshold and a language filter through to validation", async () => {
      await service.validate({
        ...run,
        languageNames: ["typescript"],
        threshold: 0.9,
      });

      expect(validationService.validate).toHaveBeenCalledWith(
        expect.objectContaining({
          languageNames: ["typescript"],
          threshold: 0.9,
        }),
      );
    });

    // A narrowing that matches nothing produces no findings, and an empty
    // findings list is what a clean report looks like.
    it("says nothing matched rather than validating nothing", async () => {
      const empty: EmptySelection = {
        kind: "empty",
        message: "No instances belong to widget, so nothing was checked.\n",
        tagScopedNames: [],
        templateNames: ["widget"],
      };

      vi.mocked(runSelectionService.selectTemplates).mockResolvedValue(
        CONFIGURATION,
      );
      vi.mocked(runSelectionService.selectInstances).mockReturnValue([]);
      vi.mocked(runSelectionService.describeEmptySelection).mockReturnValue(
        empty,
      );

      await expect(
        service.validate({ ...run, templateNames: ["widget"] }),
      ).resolves.toStrictEqual(empty);
      expect(validationService.validate).not.toHaveBeenCalled();
    });

    it("says nothing was checked when no instance exists at all", async () => {
      vi.mocked(runSelectionService.selectInstances).mockReturnValue([]);

      await service.validate({ ...run, instanceGlobs: ["tools/*"] });

      expect(runSelectionService.describeEmptySelection).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        instanceGlobs: ["tools/*"],
        selectedTemplates: undefined,
      });
      expect(validationService.validate).not.toHaveBeenCalled();
    });

    it.each([
      ["a missing file", new Error("ENOENT: no such file")],
      ["an unreadable module", new Error("Cannot find module './x'")],
      ["a syntax error", new SyntaxError("Unexpected token")],
      ["a value that is no error", "not an Error"],
    ])(
      "returns a configuration rejection for %s",
      async (_name, thrown: unknown) => {
        vi.mocked(
          configurationService.loadConformetryConfiguration,
        ).mockRejectedValue(thrown);

        await expect(service.validate(run)).resolves.toStrictEqual(
          configurationRejection(
            thrown instanceof Error ? thrown.message : String(thrown),
          ),
        );
        expect(runSelectionService.selectTemplates).not.toHaveBeenCalled();
      },
    );

    it("returns the rejection selection raised for an unknown template", async () => {
      vi.mocked(runSelectionService.selectTemplates).mockResolvedValue(
        commandLineRejection("Unknown template"),
      );

      await expect(
        service.validate({ ...run, templateNames: ["nope"] }),
      ).resolves.toStrictEqual(commandLineRejection("Unknown template"));
      expect(validationService.validate).not.toHaveBeenCalled();
    });
  });

  describe("validateInstances", () => {
    const run = {
      configuration: CONFIGURATION,
      instances: [INSTANCE],
      workingDirectory: WORKING_DIRECTORY,
    };

    it("renders the report against the working directory", () => {
      service.validateInstances(run);

      expect(reportingService.formatReport).toHaveBeenCalledWith({
        fileResults: [],
        scores: [],
        total: PASSED.total,
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("names each failed instance and the reason the run failed", () => {
      vi.mocked(validationService.validate).mockReturnValue(FAILED);

      expect(service.validateInstances(run)).toMatchObject({
        checkedCount: 1,
        failed: true,
        failedCount: 1,
        failureMessage:
          "Validation failed: /w/gears scored 75% against widget (threshold 100%).",
        unmatchedCount: 0,
      });
    });

    describe("when no file is in the languages asked for", () => {
      const compareNothing = (
        result: RunValidationResult,
        languageNames?: string[],
      ): ValidatedRun => {
        vi.mocked(validationService.validate).mockReturnValue({
          ...result,
          comparedCount: 0,
        });

        return service.validateInstances({ ...run, languageNames });
      };

      it("says nothing was checked rather than that all conform", () => {
        expect(compareNothing(PASSED, ["python", "json"])).toMatchObject({
          checkedCount: 0,
          failed: false,
          report:
            "No file is in the languages asked for (python, json), so nothing was checked.",
        });
      });

      it("still reports what it did find", () => {
        expect(compareNothing(FAILED, ["python"]).report).not.toContain(
          "nothing was checked",
        );
      });

      it("reports as usual a run that asked for none", () => {
        expect(compareNothing(PASSED, []).report).not.toContain(
          "nothing was checked",
        );
        expect(compareNothing(PASSED).report).not.toContain(
          "nothing was checked",
        );
      });
    });

    it("says so when an instance above its threshold was not wholly checked", () => {
      vi.mocked(validationService.validate).mockReturnValue({
        ...FAILED,
        scores: FAILED.scores.map((score) => ({ ...score, threshold: 0.7 })),
      });

      expect(service.validateInstances(run).failureMessage).toBe(
        "Validation failed: /w/gears could not be wholly checked against widget.",
      );
    });

    // An unmatched instance has no score to report, so the count is the only
    // thing that can explain why the run failed.
    it("counts the unmatched instances in the failure message", () => {
      vi.mocked(validationService.validate).mockReturnValue({
        ...PASSED,
        ok: false,
        unmatched: [
          { instance: INSTANCE, reason: "no-match", tiedTemplateNames: [] },
        ],
      });

      expect(service.validateInstances(run)).toMatchObject({
        failureMessage: "Validation failed: 1 instance(s) matched no template.",
        unmatchedCount: 1,
      });
    });
  });

  describe("generate", () => {
    const run = {
      configurationPath: "configuration/conformetry.config.ts",
      directory: "/tmp/out",
      rawArguments: [],
      template: "widget",
      workingDirectory: WORKING_DIRECTORY,
    };

    it("renders the named template and reports what it wrote", async () => {
      await expect(service.generate(run)).resolves.toStrictEqual({
        generatedFilePaths: ["/w/generated/widget/my-widget.ts"],
        kind: "generated",
        outputDirectoryPath: "/w/generated/widget",
        templateName: "widget",
      });
      expect(generationService.runGenerator).toHaveBeenCalledWith({
        configurationDirectoryPath: "/w/configuration",
        definition: {
          name: "widget",
          templateDirectoryPath: "/w/configuration/templates/widget",
        },
        inputs: { name: "my-widget" },
        instancePath: "/tmp/out",
        optionalInputNames: [],
      });
    });

    it("reads the configuration the service resolved", async () => {
      await service.generate(run);

      expect(
        configurationService.resolveConfigurationPath,
      ).toHaveBeenCalledWith("configuration/conformetry.config.ts");
      expect(
        configurationService.loadConformetryConfiguration,
      ).toHaveBeenCalledWith("/w/configuration/conformetry.config.ts");
    });

    it("names the available templates when asked for an unknown one", async () => {
      vi.mocked(runSelectionService.resolveTemplateName).mockResolvedValue(
        "nope",
      );

      await expect(
        service.generate({ ...run, template: "nope" }),
      ).resolves.toStrictEqual(
        commandLineRejection('Unknown template "nope". Available: widget'),
      );
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });

    it("returns the rejection template resolution raised", async () => {
      vi.mocked(runSelectionService.resolveTemplateName).mockResolvedValue(
        commandLineRejection("No template was selected."),
      );

      await expect(
        service.generate({ ...run, template: undefined }),
      ).resolves.toStrictEqual(
        commandLineRejection("No template was selected."),
      );
    });

    it("refuses a run that names no directory, before asking for inputs", async () => {
      const outcome = await service.generate({ ...run, directory: undefined });

      expect(outcome).toMatchObject({
        kind: "rejected",
        rejection: {
          kind: "command-line",
          reasons: [
            expect.stringContaining(
              "Generator widget cannot tell where to write its output",
            ) as string,
          ],
        },
      });
      expect(
        configurationService.resolveGeneratorInputs,
      ).not.toHaveBeenCalled();
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });

    describe("under a parent", () => {
      const readRoot = useTemporaryDirectory("run-parent");

      it("writes into the folder the template's units sit in", async () => {
        const directory = path.join(readRoot(), "src/components");

        await mkdir(path.join(directory, "search"), { recursive: true });
        vi.mocked(
          configurationService.loadConformetryConfiguration,
        ).mockResolvedValue({
          generators: [
            {
              ...WIDGET_DEFINITION,
              instances: [{ patterns: ["src/components/**/hooks/use-*"] }],
            },
          ],
        });
        await service.generate({ ...run, directory, parent: "search" });

        expect(generationService.runGenerator).toHaveBeenCalledWith(
          expect.objectContaining({
            instancePath: path.join(directory, "search/hooks"),
          }),
        );
      });

      it("refuses a directory that does not exist, naming it", async () => {
        const directory = path.join(readRoot(), "absent");

        await expect(
          service.generate({ ...run, directory, parent: "search" }),
        ).resolves.toMatchObject(
          commandLineRejection(
            `No unit named search under ${directory}. Generate it first, or name an existing one.`,
          ),
        );
        expect(generationService.runGenerator).not.toHaveBeenCalled();
      });

      it("reports a thrown value that is not an error", async () => {
        const resolveParentDirectory = vi
          .spyOn(ParentService.prototype, "resolveParentDirectory")
          .mockImplementation(() => {
            const reason: unknown = "unreadable";

            throw reason;
          });

        await expect(
          service.generate({ ...run, parent: "search" }),
        ).resolves.toStrictEqual(commandLineRejection("unreadable"));

        resolveParentDirectory.mockRestore();
      });
    });

    // `allowUnknownOptions` is on, so commander accepts `--generator`. Left
    // alone it would be read as an input nothing declares and dropped.
    it.each(["--generator", "--generator=widget"])(
      "refuses %s rather than ignoring it",
      async (argument) => {
        await expect(
          service.generate({ ...run, rawArguments: [argument] }),
        ).resolves.toMatchObject({
          kind: "rejected",
          rejection: {
            kind: "command-line",
            reasons: [
              expect.stringContaining("--generator was removed") as string,
            ],
          },
        });
        expect(generationService.runGenerator).not.toHaveBeenCalled();
      },
    );

    it("returns a configuration rejection for a configuration that cannot be loaded", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockRejectedValue(new Error("ENOENT: no such file"));

      await expect(service.generate(run)).resolves.toStrictEqual(
        configurationRejection("ENOENT: no such file"),
      );
      expect(runSelectionService.resolveTemplateName).not.toHaveBeenCalled();
    });

    // An input is required unless its definition marks it optional.
    it("declares every configured input required, leaving the asking to the input layer", async () => {
      await service.generate({ ...run, rawArguments: ["--name=x"] });

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: ["--name=x"],
        schema: {
          properties: { name: { type: "string" } },
          required: ["name"],
        },
      });
    });

    it("leaves an optional input out of required, and omitting it is valid", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockResolvedValue({
        generators: [
          {
            inputs: {
              name: { type: "string" },
              parent: { optional: true, type: "string" },
            },
            instances: [],
            name: "widget",
            templatePath: "configuration/templates/widget",
          },
        ],
      });

      await service.generate(run);

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: [],
        schema: {
          properties: { name: { type: "string" }, parent: { type: "string" } },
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
      ).mockResolvedValue({
        generators: [
          {
            inputs: {},
            instances: [],
            name: "widget",
            templatePath: "configuration/templates/widget",
          },
        ],
      });

      await service.generate(run);

      expect(configurationService.resolveGeneratorInputs).toHaveBeenCalledWith({
        rawArguments: [],
        schema: { properties: {}, required: [] },
      });
    });

    it.each<[string, () => Error]>([
      ["an input nobody could be asked for", () => new InputError("no name")],
      ["an input that fails validation", () => new Error("bad name")],
    ])("returns a command-line rejection for %s", async (_name, refuse) => {
      const refusal = refuse();

      vi.mocked(configurationService.resolveGeneratorInputs).mockRejectedValue(
        refusal,
      );

      await expect(service.generate(run)).resolves.toStrictEqual(
        commandLineRejection(refusal.message),
      );
      expect(generationService.runGenerator).not.toHaveBeenCalled();
    });
  });

  describe("generateInstance", () => {
    const run = {
      configurationPath: CONFIGURATION_PATH,
      definition: WIDGET_DEFINITION,
      inputs: { name: "my-widget" },
      instancePath: "/tmp/out",
      workingDirectory: WORKING_DIRECTORY,
    };

    it("forwards the hooks a generator declares to the runtime", async () => {
      const hooks = {
        postGenerate: vi.fn<GeneratorHook>(),
        preGenerate: vi.fn<GeneratorHook>(),
      };

      await service.generateInstance({
        ...run,
        definition: { ...WIDGET_DEFINITION, hooks },
      });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          definition: {
            hooks,
            name: "widget",
            templateDirectoryPath: "/w/configuration/templates/widget",
          },
        }),
      );
    });

    it("hands the runtime the directory of the configuration that declared it", async () => {
      await service.generateInstance(run);

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({
          configurationDirectoryPath: "/w/configuration",
        }),
      );
    });

    it("hands a host's own filesystem and formatter to the runtime", async () => {
      const filesystem: FileSystemAdapter = {
        listDirectory: vi.fn<FileSystemAdapter["listDirectory"]>(),
        makeDirectory: vi.fn<FileSystemAdapter["makeDirectory"]>(),
        readFile: vi.fn<FileSystemAdapter["readFile"]>(),
        writeFile: vi.fn<FileSystemAdapter["writeFile"]>(),
      };
      const formatter: FormatterAdapter = {
        formatFiles: vi.fn<FormatterAdapter["formatFiles"]>(),
      };

      await service.generateInstance({ ...run, filesystem, formatter });

      expect(generationService.runGenerator).toHaveBeenCalledWith(
        expect.objectContaining({ filesystem, formatter }),
      );
    });
  });

  describe("listInstances", () => {
    const run = {
      configurationPath: "custom/conformetry.config.ts",
      workingDirectory: WORKING_DIRECTORY,
    };

    beforeEach(() => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedInstances,
      ).mockReturnValue([GEARS]);
    });

    it("lists every instance found, shortened against the working directory", async () => {
      const listing = await service.listInstances(run);

      expect(listing).toContain("packages/widgets/src/modules/gears");
      expect(listing).toContain("widget 5/5 files 100%");
      expect(listing).not.toContain(GEARS.path);
      expect(
        configurationService.loadConformetryConfiguration,
      ).toHaveBeenCalledWith("custom/conformetry.config.ts");
    });

    it("returns a configuration rejection for a configuration that cannot be loaded", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockRejectedValue(new Error("ENOENT: no such file"));

      await expect(service.listInstances(run)).resolves.toStrictEqual(
        configurationRejection("ENOENT: no such file"),
      );
    });

    it("passes the template filter through", async () => {
      await service.listInstances({ ...run, templateNames: ["widget"] });

      expect(
        instanceDiscoveryService.resolveInventoriedInstances,
      ).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        templateNames: ["widget"],
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("writes parseable output carrying every instance", async () => {
      const listing = await service.listInstances({ ...run, json: true });

      expect(JSON.parse(listingOf(listing))).toStrictEqual([
        { ...GEARS, path: "packages/widgets/src/modules/gears" },
      ]);
    });

    it("says so when the configured globs find nothing", async () => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedInstances,
      ).mockReturnValue([]);

      await expect(service.listInstances(run)).resolves.toContain(
        "No instances were found",
      );
    });

    it("distinguishes an unmatched filter from an empty workspace", async () => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedInstances,
      ).mockReturnValue([]);

      await expect(
        service.listInstances({ ...run, templateNames: ["nope"] }),
      ).resolves.toContain("No instance is explained by those templates");
    });
  });

  describe("listTemplates", () => {
    const run = {
      configurationPath: "custom/conformetry.config.ts",
      workingDirectory: WORKING_DIRECTORY,
    };

    beforeEach(() => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedTemplates,
      ).mockReturnValue([WIDGET]);
    });

    it("returns a configuration rejection for a configuration that cannot be loaded", async () => {
      vi.mocked(
        configurationService.loadConformetryConfiguration,
      ).mockRejectedValue(new Error("ENOENT: no such file"));

      await expect(service.listTemplates(run)).resolves.toStrictEqual(
        configurationRejection("ENOENT: no such file"),
      );
    });

    it("names every declared template with its description and folder", async () => {
      const listing = await service.listTemplates(run);

      expect(listing).toContain("widget");
      expect(listing).toContain("A widget module");
      expect(listing).toContain("configuration/templates/widget");
    });

    // A bare listing is a registry; naming every instance of every template
    // would bury the names somebody actually asked for.
    it("omits instances unless the caller narrowed by path", async () => {
      await expect(service.listTemplates(run)).resolves.not.toContain(
        "Instances:",
      );
    });

    it("reports which templates explain a path, shortened against the working directory", async () => {
      const listing = await service.listTemplates({
        ...run,
        instancePatterns: ["packages/*"],
      });

      expect(listing).toContain("Instances:");
      expect(listing).toContain("packages/widgets/src/modules/gears");
      expect(listing).not.toContain(GEARS.path);
      expect(
        instanceDiscoveryService.resolveInventoriedTemplates,
      ).toHaveBeenCalledWith({
        configuration: CONFIGURATION,
        instancePatterns: ["packages/*"],
        workingDirectory: WORKING_DIRECTORY,
      });
    });

    it("writes parseable output carrying every template", async () => {
      const listing = await service.listTemplates({ ...run, json: true });

      expect(JSON.parse(listingOf(listing))).toStrictEqual([
        {
          ...WIDGET,
          instances: [
            {
              ...WIDGET.instances[0],
              name: "packages/widgets/src/modules/gears",
            },
          ],
        },
      ]);
    });

    it("says so when the configuration declares no templates", async () => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedTemplates,
      ).mockReturnValue([]);

      await expect(service.listTemplates(run)).resolves.toContain(
        "No templates",
      );
    });

    it("distinguishes an unexplained path from an empty configuration", async () => {
      vi.mocked(
        instanceDiscoveryService.resolveInventoriedTemplates,
      ).mockReturnValue([]);

      await expect(
        service.listTemplates({ ...run, instancePatterns: ["nowhere"] }),
      ).resolves.toContain("No template explains those paths");
    });
  });
});
