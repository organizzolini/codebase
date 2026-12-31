import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import {
  ConfigurationFileNotFoundError,
  InputError,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";
import {
  MarkdownReportService,
  OutputJsonService,
  WriteDestinationsService,
} from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallableAddressService } from "../../../callables/modules/callable-address/callable-address.service";
import { ADDRESS_NOT_FOUND_ADVICE } from "../address-lookup/address-lookup.constants";

import { RunService } from "./run.service";

import type { CallidescopeMeasurement } from "../../callidescope.types";
import type { PreparedRun } from "./run.types";
import type {
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  RunMode,
} from "@callidescope/input";

/** Builds a resolved configuration with no destinations configured. */
function buildConfiguration(
  overrides: Partial<ResolvedCallidescopeConfiguration> = {},
): ResolvedCallidescopeConfiguration {
  return {
    defaultExclude: [],
    directories: ["packages/one"],
    entryPoints: {
      addresses: [],
      decorators: [],
      includeExports: true,
      includeOrphans: true,
      includeTests: false,
    },
    exclude: [],
    excludeCallees: [],
    excludeFrom: [],
    limits: {
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 6,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    skipsHiddenFolders: true,
    testFolders: ["testing"],
    write: { json: undefined, markdown: undefined, mermaid: undefined },
    ...overrides,
  };
}

/** A mode that gates nothing and touches no file. */
function buildMode(overrides: Partial<RunMode> = {}): RunMode {
  return {
    checksBreadth: false,
    checksComponentBreadth: false,
    checksComponentDepth: false,
    checksDepth: false,
    checksDomBreadth: false,
    checksDomDepth: false,
    checksReports: false,
    writes: false,
    ...overrides,
  };
}

/** A traced outcome that found nothing and left no address unresolved. */
function buildOutcome(
  overrides: Partial<CallidescopeMeasurement> = {},
): CallidescopeMeasurement {
  return {
    callStacks: {
      callables: [],
      entryPoints: [],
      projectNames: [],
    },
    projectLimits: createMock<ProjectLimitsLookup>(),
    projectNames: [],
    result: {
      deepStacks: [],
      projects: [],
      reactResults: [],
      summary: {
        callableCount: 1,
        cyclicComponentCount: 0,
        edgeCount: 0,
        entryPointCount: 0,
        fileCount: 1,
        maximumDepth: 0,
        projectCount: 1,
        unresolvedCallCount: 0,
      },
      wideCallables: [],
    },
    startingProjectRoots: new Map(),
    unresolvedAddresses: [],
    writeByProject: new Map(),
    ...overrides,
  };
}

/** A prepared run for the format and mode a test cares about. */
function buildPrepared(overrides: Partial<PreparedRun> = {}): PreparedRun {
  const configuration = buildConfiguration();

  return {
    configuration,
    format: "markdown",
    mode: buildMode(),
    requestedFormat: undefined,
    trace: {
      configuration,
      configurationPath: "/workspace/callidescope.config.ts",
      directories: configuration.directories,
      workspaceRoot: "/workspace",
    },
    ...overrides,
  };
}

describe(RunService, () => {
  let callableAddressService: ReturnType<
    typeof createMock<CallableAddressService>
  >;
  let configurationService: ReturnType<typeof createMock<ConfigurationService>>;
  let markdownReportService: ReturnType<
    typeof createMock<MarkdownReportService>
  >;
  let outputJsonService: ReturnType<typeof createMock<OutputJsonService>>;
  let service: RunService;
  let writeDestinationsService: ReturnType<
    typeof createMock<WriteDestinationsService>
  >;

  beforeEach(async () => {
    callableAddressService = createMock<CallableAddressService>();
    configurationService = createMock<ConfigurationService>();
    markdownReportService = createMock<MarkdownReportService>();
    outputJsonService = createMock<OutputJsonService>();
    writeDestinationsService = createMock<WriteDestinationsService>();

    ({ instance: service } = await buildTestingModule(RunService, {
      providers: [
        { provide: CallableAddressService, useValue: callableAddressService },
        { provide: ConfigurationService, useValue: configurationService },
        { provide: MarkdownReportService, useValue: markdownReportService },
        { provide: OutputJsonService, useValue: outputJsonService },
        {
          provide: WriteDestinationsService,
          useValue: writeDestinationsService,
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunService, {
      mocks: [
        CallableAddressService,
        ConfigurationService,
        MarkdownReportService,
        OutputJsonService,
        WriteDestinationsService,
      ],
    });

    expect(instance).toBeInstanceOf(RunService);
  });

  // 🔍 Preparing a run

  describe("prepare", () => {
    it("reads the command line from the working directory it is given", async () => {
      const configuration = buildConfiguration();

      // The terminal prompt filling in a format the command line left out.
      configurationService.resolveFormatOption.mockResolvedValue({
        format: "json",
      });
      configurationService.prepareRun.mockResolvedValue({
        errors: [],
        run: {
          authoredLimits: undefined,
          configuration,
          configurationPath: "/workspace/callidescope.config.ts",
          format: "json",
          limitOverrides: { maximumCallableDepth: 3 },
          mode: buildMode({ writes: true }),
          workspaceRoot: "/workspace",
        },
      });

      const result = await service.prepare({
        options: { config: "callidescope.config.ts" },
        workingDirectory: "/workspace",
      });

      expect(configurationService.prepareRun).toHaveBeenCalledWith(
        { format: "json" },
        "/workspace",
      );
      expect(result).toStrictEqual({
        failed: false,
        prepared: {
          configuration,
          format: "json",
          mode: buildMode({ writes: true }),
          requestedFormat: "json",
          trace: {
            authoredLimits: undefined,
            configuration,
            configurationPath: "/workspace/callidescope.config.ts",
            // Read off the configuration, which already merged the flag with the configured list.
            directories: ["packages/one"],
            limitOverrides: { maximumCallableDepth: 3 },
            workspaceRoot: "/workspace",
          },
        },
      });
    });

    // Every reason at once, so one run names every flag to fix.
    it("returns a command-line rejection naming every reason the command line was refused for", async () => {
      configurationService.resolveFormatOption.mockResolvedValue({});
      configurationService.prepareRun.mockResolvedValue({
        errors: ["--check needs a value", "--write cannot be combined"],
        run: undefined,
      });

      await expect(
        service.prepare({
          options: { config: "callidescope.config.ts" },
          workingDirectory: "/workspace",
        }),
      ).resolves.toStrictEqual({
        failed: true,
        rejection: {
          kind: "command-line",
          reasons: ["--check needs a value", "--write cannot be combined"],
        },
      });
    });
  });

  describe("prepare refusals", () => {
    const options = { config: "callidescope.config.ts" };
    const workingDirectory = "/workspace";

    it("returns a command-line rejection when the format prompt is refused", async () => {
      configurationService.resolveFormatOption.mockRejectedValue(
        new InputError("An output format (--format) was not answered."),
      );

      await expect(
        service.prepare({ options, workingDirectory }),
      ).resolves.toStrictEqual({
        failed: true,
        rejection: {
          kind: "command-line",
          reasons: ["An output format (--format) was not answered."],
        },
      });
    });

    it.each([
      new ConfigurationFileNotFoundError("/workspace/callidescope.config.ts"),
      new UnknownConfigurationFileTypeError("/workspace/callidescope.config.x"),
    ])("returns a configuration rejection for $name", async (error: Error) => {
      configurationService.resolveFormatOption.mockResolvedValue({});
      configurationService.prepareRun.mockRejectedValue(error);

      await expect(
        service.prepare({ options, workingDirectory }),
      ).resolves.toStrictEqual({
        failed: true,
        rejection: { kind: "configuration", reasons: [error.message] },
      });
    });

    it("still throws what is the tool's own fault", async () => {
      configurationService.resolveFormatOption.mockResolvedValue({});
      configurationService.prepareRun.mockRejectedValue(new TypeError("bug"));

      await expect(
        service.prepare({ options, workingDirectory }),
      ).rejects.toThrow(TypeError);
    });
  });

  // 🧭 Planning a trace

  it("resolves a relative configuration path against the workspace root", async () => {
    const configuration = buildConfiguration();

    configurationService.resolveDirectories.mockImplementation(
      ({ configured, named }) => [...(named ?? configured)],
    );
    configurationService.loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration,
      path: "/workspace/configuration/callidescope.config.ts",
    });

    await expect(
      service.plan({
        configurationPath: "configuration/callidescope.config.ts",
        directories: ["packages/one"],
        workspaceRoot: "/workspace",
      }),
    ).resolves.toStrictEqual({
      failed: false,
      trace: {
        configuration,
        configurationPath: "/workspace/configuration/callidescope.config.ts",
        directories: ["packages/one"],
        workspaceRoot: "/workspace",
      },
    });
    expect(configurationService.loadConfigurationFile).toHaveBeenCalledWith({
      configurationPath: path.resolve(
        "/workspace",
        "configuration/callidescope.config.ts",
      ),
    });
  });

  it("plans the configured directories when none is named", async () => {
    configurationService.loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: buildConfiguration({ directories: ["packages/two"] }),
      path: "/workspace/a.ts",
    });
    configurationService.resolveDirectories.mockImplementation(
      ({ configured, named }) => [...(named ?? configured)],
    );

    await expect(
      service.plan({
        configurationPath: "a.ts",
        directories: [],
        workspaceRoot: "/workspace",
      }),
    ).resolves.toMatchObject({ trace: { directories: ["packages/two"] } });
  });

  it("returns a configuration rejection for a missing configuration file", async () => {
    const error = new ConfigurationFileNotFoundError("/workspace/missing.ts");

    configurationService.loadConfigurationFile.mockRejectedValue(error);

    await expect(
      service.plan({
        configurationPath: "missing.ts",
        directories: [],
        workspaceRoot: "/workspace",
      }),
    ).resolves.toStrictEqual({
      failed: true,
      rejection: { kind: "configuration", reasons: [error.message] },
    });
  });

  it("still throws what is the tool's own fault while planning", async () => {
    configurationService.loadConfigurationFile.mockRejectedValue(
      new TypeError("bug"),
    );

    await expect(
      service.plan({
        configurationPath: "a.ts",
        directories: [],
        workspaceRoot: "/workspace",
      }),
    ).rejects.toThrow(TypeError);
  });

  // 🖨️ Rendering

  it.each([
    ["markdown", "tree"],
    ["mermaid", "diagram"],
    ["json", "tree"],
  ] as const)(
    "renders %s as a %s with the tool's own heading",
    (format, rendering) => {
      markdownReportService.renderRun.mockReturnValue("rendered");

      const outcome = buildOutcome();

      expect(
        service.renderMarkdown({
          format,
          projectLimits: outcome.projectLimits,
          result: outcome.result,
        }),
      ).toBe("rendered");
      expect(markdownReportService.renderRun.mock.calls[0]?.[0].rendering).toBe(
        rendering,
      );
    },
  );

  // 📦 Delivering

  describe("render and sync", () => {
    it("renders markdown and leaves every file alone when the mode touches none", () => {
      markdownReportService.renderRun.mockReturnValue("# report");
      configurationService.touchesFiles.mockReturnValue(false);

      const run = { outcome: buildOutcome(), prepared: buildPrepared() };

      expect(service.render(run)).toStrictEqual({
        failed: false,
        report: "# report",
      });
      expect(service.sync(run)).toStrictEqual([]);
      expect(writeDestinationsService.syncDestinations).not.toHaveBeenCalled();
    });

    it("renders json to the configured destination, or to a pathless default", () => {
      outputJsonService.buildReport.mockReturnValue("{}");
      configurationService.touchesFiles.mockReturnValue(false);

      service.render({
        outcome: buildOutcome(),
        prepared: buildPrepared({ format: "json" }),
      });

      expect(
        outputJsonService.buildReport.mock.calls[0]?.[0].destination,
      ).toStrictEqual({
        indentation: 2,
        path: "",
      });

      const json = { indentation: 4, path: "output/report.json" };

      service.render({
        outcome: buildOutcome(),
        prepared: buildPrepared({
          configuration: buildConfiguration({
            write: { json, markdown: undefined, mermaid: undefined },
          }),
          format: "json",
        }),
      });

      expect(outputJsonService.buildReport.mock.calls[1]?.[0].destination).toBe(
        json,
      );
    });

    // Reports are produced before either finding is weighed.
    it("syncs the destinations and hands back what is stale when the mode reads files", () => {
      const outcome = buildOutcome({
        startingProjectRoots: new Map([["one", "packages/one"]]),
      });

      markdownReportService.renderRun.mockReturnValue("# report");
      configurationService.touchesFiles.mockReturnValue(true);
      writeDestinationsService.syncDestinations.mockReturnValue(["README.md"]);

      const stalePaths = service.sync({
        outcome,
        prepared: buildPrepared({ mode: buildMode({ checksReports: true }) }),
      });

      expect(stalePaths).toStrictEqual(["README.md"]);
      expect(writeDestinationsService.syncDestinations).toHaveBeenCalledWith(
        expect.objectContaining({
          check: true,
          startingProjectRoots: outcome.startingProjectRoots,
        }),
      );
    });

    // Returned before anything is rendered or written, like every other refusal.
    it("returns a configuration rejection for a run whose declared address named no callable, rendering nothing", () => {
      configurationService.touchesFiles.mockReturnValue(true);

      const result = service.render({
        outcome: buildOutcome({
          unresolvedAddresses: [
            {
              address: "a.ts#Gone",
              projectName: "one",
              resolution: { kind: "not-found" },
            },
            {
              address: "bad",
              projectName: undefined,
              resolution: { kind: "invalid", reason: "needs a '#'" },
            },
          ],
        }),
        prepared: buildPrepared(),
      });

      expect(result).toStrictEqual({
        failed: true,
        rejection: {
          kind: "configuration",
          reasons: [
            '2 declared entry points did not resolve. (1) one declares an entryPoints.addresses entry that resolves to nothing: "a.ts#Gone". ' +
              `${ADDRESS_NOT_FOUND_ADVICE} ` +
              "(2) the workspace configuration declares an invalid entryPoints.addresses entry. needs a '#'",
          ],
        },
      });
      expect(markdownReportService.renderRun).not.toHaveBeenCalled();
      expect(writeDestinationsService.syncDestinations).not.toHaveBeenCalled();
    });

    it.each([
      [
        { kind: "not-found" },
        `one declares an entryPoints.addresses entry that resolves to nothing: "a.ts#Gone". ${ADDRESS_NOT_FOUND_ADVICE}`,
      ],
      [
        { kind: "invalid", reason: "needs a '#'" },
        "one declares an invalid entryPoints.addresses entry. needs a '#'",
      ],
      [
        { candidates: [], kind: "ambiguous" },
        'one declares an entryPoints.addresses entry that matches more than one declaration: "a.ts#Gone". Pick one.',
      ],
    ] as const)(
      "describes a %j address in the refusal",
      (resolution, sentence) => {
        callableAddressService.describeCandidates.mockReturnValue("Pick one.");

        const result = service.render({
          outcome: buildOutcome({
            unresolvedAddresses: [
              { address: "a.ts#Gone", projectName: "one", resolution },
            ],
          }),
          prepared: buildPrepared(),
        });

        expect(result).toStrictEqual({
          failed: true,
          rejection: {
            kind: "configuration",
            reasons: [sentence],
          },
        });
      },
    );
  });
});
