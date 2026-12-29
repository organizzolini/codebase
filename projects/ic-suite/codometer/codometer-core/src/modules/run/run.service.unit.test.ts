import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationModule, ConfigurationService } from "@codometer/input";
import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InvalidConfigurationError,
  InvalidLimitValueError,
  UnknownConfigurationFileTypeError,
} from "@codometer/interface";
import {
  buildCodeStatistics,
  throwUnknown,
} from "@codometer/interface/testing";
import {
  DeliveryService,
  DocumentsService,
  RenderConfigurationService,
  RenderModule,
  RenderService,
} from "@codometer/output";
import { createMock } from "@golevelup/ts-vitest";
import { Test } from "@nestjs/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput, createTemporaryDirectory } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureService } from "../measure/measure.service";
import { SourceScopeService } from "../measure/modules/source-scope/source-scope.service";

import { ConfigurationListingService } from "./modules/configuration-listing/configuration-listing.service";
import { DestinationsService } from "./modules/destinations/destinations.service";
import { ReportService } from "./modules/report/report.service";
import { UnsupportedConfigurationFormatError } from "./run.constants";
import { RunService } from "./run.service";

import type { MeasureArguments } from "../measure/measure.types";
import type { EvaluatedLimit } from "../measure/modules/limits/limits.types";
import type {
  CompareRunOptions,
  MeasuredDirectory,
  MeasurementRun,
  MeasurementStart,
} from "./run.types";
import type { LoggerService } from "@codebase/observability";
import type { CapturedOutput } from "@codebase/testing";
import type {
  MeasureCommandOptions,
  ResolvedCodometerConfiguration,
  ResolvedCodometerInput,
  ResolvedCodometerLimit,
} from "@codometer/input";
import type {
  CodometerChangeReport,
  CodometerReport,
} from "@codometer/interface";
import type {
  JsonService,
  MarkdownService,
  ResolvedMarkdownDestination,
} from "@codometer/output";

const statistics = buildCodeStatistics();

/** Builds a limit that came out over its value. */
function buildBreach(severity: EvaluatedLimit["severity"]): EvaluatedLimit {
  return {
    breached: true,
    label: "Bundle",
    limit: 4000,
    measured: 4529,
    metric: "size",
    severity,
    target: "codebase",
  };
}

/** Builds a resolved configuration with the given output destinations. */
function buildConfiguration(
  outputs: ResolvedCodometerConfiguration["outputs"] = [],
): ResolvedCodometerConfiguration {
  return {
    custom: [],
    defaultInput: undefined,
    exclude: ["**/node_modules/**"],
    excludeFrom: [],
    format: "markdown",
    inputs: [
      {
        analyses: ["language"],
        compression: "none",
        directory: ".",
        exclude: [],
        include: ["**/*"],
        name: "codebase",
      },
    ],
    limits: [],
    outputs,
    python: { command: "python3" },
  };
}

const markdownOutput = {
  custom: [],
  description: undefined,
  endMarker: "<!-- codometer:end -->",
  path: "README.md",
  startMarker: "<!-- codometer:start -->",
  type: "markdown" as const,
  write: undefined,
};

const jsonOutput = {
  custom: [],
  indentation: 2,
  path: "codometer-report.json",
  type: "json" as const,
};

const customStatistic = {
  color: "7c3aed",
  comment: undefined,
  group: "conventions" as const,
  label: "Comment Budget",
  patterns: [],
};

/** Resolves the real configuration service, since its flag reader is not exported. */
async function buildConfigurationService(): Promise<ConfigurationService> {
  const module = await Test.createTestingModule({
    imports: [ConfigurationModule],
  }).compile();

  return module.resolve(ConfigurationService);
}

/** The reasons a plan was refused, as one string to search. */
function describeRejection(start: MeasurementStart): string {
  return start.rejection?.reasons.join("\n") ?? "";
}

describe(RunService, () => {
  let configurationService: ConfigurationService;
  let measureService: MeasureService;
  let jsonService: JsonService;
  let markdownService: MarkdownService;
  let listingService: ConfigurationListingService;
  let renderConfigurationService: RenderConfigurationService;
  let renderService: RenderService;
  let output: CapturedOutput;

  /** Builds a run service whose measurement and output are mocked. */
  function buildService(): RunService {
    return new RunService(
      configurationService,
      measureService,
      new DeliveryService(jsonService, markdownService),
      new ReportService(),
      new DestinationsService(),
      new DocumentsService(createMock<LoggerService>()),
      renderService,
      listingService,
      renderConfigurationService,
      new SourceScopeService(),
    );
  }

  /** Measures a directory over the mocked configuration, in one call. */
  async function measureDirectory(
    options: MeasureCommandOptions = {},
    directory = process.cwd(),
  ): Promise<MeasuredDirectory> {
    return buildService().measureDirectory(
      { config: "codometer.config.ts", ...options },
      directory,
    );
  }

  /** What planning the measurement settled. */
  async function plan(
    options: MeasureCommandOptions = {},
  ): Promise<MeasurementStart> {
    const { start } = await measureDirectory(options);

    return start;
  }

  /** What the measurement found. */
  async function measure(
    options: MeasureCommandOptions = {},
  ): Promise<MeasurementRun> {
    const { run } = await measureDirectory(options);

    if (run === undefined) {
      throw new Error("the plan was refused");
    }

    return run;
  }

  /** Reports the limits the measurement found breached. */
  function measured(limits: EvaluatedLimit[]): void {
    vi.mocked(measureService.measure).mockReturnValue({
      failures: [],
      indexes: new Map(),
      inputs: [],
      limits,
      statistics,
    });
  }

  beforeEach(async () => {
    configurationService = await buildConfigurationService();
    measureService = createMock<MeasureService>();
    jsonService = createMock<JsonService>();
    markdownService = createMock<MarkdownService>();
    listingService = createMock<ConfigurationListingService>();
    renderConfigurationService = createMock<RenderConfigurationService>();
    const rendering = await Test.createTestingModule({
      imports: [RenderModule],
    }).compile();
    renderService = rendering.get(RenderService);
    output = captureOutput();
    vi.spyOn(configurationService, "loadConfiguration").mockResolvedValue(
      buildConfiguration(),
    );
    measured([]);
    vi.mocked(jsonService.render).mockReturnValue("{}\n");
    vi.mocked(jsonService.sync).mockReturnValue(true);
    vi.mocked(markdownService.renderBlock).mockReturnValue("block");
    vi.mocked(markdownService.sync).mockReturnValue(true);
    vi.mocked(listingService.describeConfigurations).mockResolvedValue({
      described: [],
      rootError: undefined,
    });
    vi.mocked(renderConfigurationService.toLimitRows).mockReturnValue([]);
    vi.mocked(renderConfigurationService.render).mockReturnValue("rendered");
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunService, {
      mocks: [
        ConfigurationListingService,
        ConfigurationService,
        DeliveryService,
        DestinationsService,
        DocumentsService,
        MeasureService,
        RenderConfigurationService,
        RenderService,
        ReportService,
        SourceScopeService,
      ],
    });

    expect(instance).toBeInstanceOf(RunService);
  });

  describe("measureDirectory", () => {
    describe("the command line", () => {
      it("refuses an unknown --check value and never measures", async () => {
        const start = await plan({ check: "bogus" });

        expect(measureService.measure).not.toHaveBeenCalled();
        expect(start.plan).toBeUndefined();
        expect(start.configurationPath).toBeUndefined();
        expect(start.rejection?.kind).toBe("command-line");
        expect(describeRejection(start)).toContain('does not accept "bogus"');
      });

      it("refuses --check reports together with --output-json", async () => {
        const start = await plan({ check: "reports", outputJson: true });

        expect(start.rejection?.kind).toBe("command-line");
      });

      it("refuses a run that names no --config, naming the flag", async () => {
        const { start } = await buildService().measureDirectory(
          {},
          process.cwd(),
        );

        expect(configurationService.loadConfiguration).not.toHaveBeenCalled();
        expect(start.rejection?.kind).toBe("configuration");
        expect(describeRejection(start)).toContain("--config is required");
      });

      it("loads exactly the configuration it was named", async () => {
        const start = await plan({
          config: "configuration/codometer.config.ts",
        });

        expect(configurationService.loadConfiguration).toHaveBeenCalledWith({
          configurationPath: "configuration/codometer.config.ts",
        });
        expect(start.configurationPath).toBe(
          "configuration/codometer.config.ts",
        );
      });

      it.each<[string, Error]>([
        [
          "no configuration path",
          new ConfigurationPathRequiredError("--config"),
        ],
        [
          "a missing configuration file",
          new ConfigurationFileNotFoundError("/missing.ts"),
        ],
        [
          "an unknown configuration file type",
          new UnknownConfigurationFileTypeError("/config.txt"),
        ],
        [
          "a configuration that breaks the schema",
          new InvalidConfigurationError("unknown key"),
        ],
        [
          "a limit that is no number",
          new InvalidLimitValueError("size", "lots"),
        ],
      ])("returns %s as a configuration rejection", async (_name, refusal) => {
        vi.mocked(configurationService.loadConfiguration).mockRejectedValue(
          refusal,
        );

        const start = await plan();

        expect(start.configurationPath).toBeUndefined();
        expect(start.rejection).toStrictEqual({
          kind: "configuration",
          reasons: [refusal.message],
        });
      });

      it.each<[string, Error]>([
        [
          "a configuration module that fails to import",
          new Error("Cannot find module './x'"),
        ],
        ["a configuration with a syntax error", new SyntaxError("bad JSON")],
      ])("returns %s as a configuration rejection", async (_name, thrown) => {
        vi.mocked(configurationService.loadConfiguration).mockRejectedValue(
          thrown,
        );

        const start = await plan();

        expect(start.rejection).toStrictEqual({
          kind: "configuration",
          reasons: [thrown.message],
        });
      });

      it("returns a thrown non-Error value as a configuration rejection naming it", async () => {
        vi.mocked(configurationService.loadConfiguration).mockImplementation(
          () => {
            throwUnknown("not an Error");
          },
        );

        const start = await plan();

        expect(start.rejection).toStrictEqual({
          kind: "configuration",
          reasons: ["not an Error"],
        });
      });

      it("refuses a bare --output-json when the configuration names no json output, after reading the configuration", async () => {
        const start = await plan({ outputJson: true });

        expect(start.configurationPath).toBe("codometer.config.ts");
        expect(start.rejection?.kind).toBe("command-line");
        expect(describeRejection(start)).toContain(
          "--output-json needs a path",
        );
      });

      it("refuses an unknown --format value", async () => {
        const start = await plan({ format: "yaml" });

        expect(start.rejection?.kind).toBe("command-line");
      });
    });

    describe("a fault in the measurement", () => {
      it("is kept beside what planning settled, so the host can still log it", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([jsonOutput]),
        );
        vi.mocked(measureService.measure).mockImplementationOnce(() => {
          throw new Error("empty target");
        });

        const measured = await measureDirectory({ outputJson: true });

        expect(measured.start.plan?.outputPaths).toStrictEqual([
          "codometer-report.json",
        ]);
        expect(measured.run).toBeUndefined();
        expect(measured.failed).toBe(true);
        expect(measured.failure).toStrictEqual(new Error("empty target"));
        expect(measured.report).toBe("empty target");
      });

      it("keeps a thrown non-Error value as an Error naming it", async () => {
        vi.mocked(measureService.measure).mockImplementationOnce(() => {
          throwUnknown("not an Error");
        });

        const measured = await measureDirectory();

        expect(measured.failure).toStrictEqual(new Error("not an Error"));
      });
    });

    describe("what it hands the host", () => {
      it("returns the rejection reasons joined, and no run", async () => {
        const measured = await measureDirectory({
          check: "bogus",
          outputJson: true,
        });

        expect(measured.run).toBeUndefined();
        expect(measured.failed).toBe(true);
        expect(measured.failure).toBeUndefined();
        expect(measured.report).toBe(
          measured.start.rejection?.reasons.join("\n"),
        );
        expect(measured.report).toContain('does not accept "bogus"');
      });

      it("returns findings and failed for a breached limit", async () => {
        measured([buildBreach("fail")]);

        const result = await measureDirectory({ check: "limits" });

        expect(result.failed).toBe(true);
        expect(result.failure).toBeUndefined();
        expect(result.report).toBe("Breached size: measured 4529, limit 4000");
        expect(result.run?.findings.failing).toStrictEqual([
          buildBreach("fail"),
        ]);
        expect(result.start.rejection).toBeUndefined();
      });

      it("returns a pass with nothing to report", async () => {
        const result = await measureDirectory();

        expect(result.failed).toBe(false);
        expect(result.report).toBe("");
        expect(result.run).toBeDefined();
      });
    });

    describe("--inputs", () => {
      it("replaces every configured input with the given globs", async () => {
        await measure({ inputs: ["dist/**/*.js", "!dist/**/*.map.js"] });

        expect(measureService.measure).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining<Partial<MeasureArguments>>({
            configuration: expect.objectContaining<
              Partial<ResolvedCodometerConfiguration>
            >({
              inputs: [
                expect.objectContaining<Partial<ResolvedCodometerInput>>({
                  analyses: ["language"],
                  include: ["dist/**/*.js", "!dist/**/*.map.js"],
                }),
              ],
            }),
          }),
        );
      });

      it("leaves the configured inputs alone when the flag is never passed", async () => {
        await measure();

        expect(measureService.measure).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining<Partial<MeasureArguments>>({
            configuration: expect.objectContaining<
              Partial<ResolvedCodometerConfiguration>
            >({
              inputs: buildConfiguration().inputs,
            }),
          }),
        );
      });
    });

    describe("which inputs a check measures", () => {
      const compiledInput: ResolvedCodometerInput = {
        analyses: ["size"],
        compression: "gzip",
        directory: ".",
        exclude: [],
        include: ["dist/**/*.js"],
        name: "compiled",
      };

      const sourceLimit: ResolvedCodometerLimit = {
        label: "Comments",
        metric: "custom.Comments",
        severity: "fail",
        value: 0,
      };
      const buildLimit: ResolvedCodometerLimit = {
        label: "Size",
        metric: "compiled.size",
        severity: "fail",
        value: 10,
      };

      /** A configuration with the source tree and a build, each with a limit. */
      function buildTwoInputs(): ResolvedCodometerConfiguration {
        const configuration = buildConfiguration();

        return {
          ...configuration,
          defaultInput: "codebase",
          inputs: [...configuration.inputs, compiledInput],
          limits: [sourceLimit, buildLimit],
        };
      }

      beforeEach(() => {
        vi.spyOn(configurationService, "loadConfiguration").mockResolvedValue(
          buildTwoInputs(),
        );
      });

      it("measures only the source tree for --check limits, leaving out a build and its limits", async () => {
        await measure({ check: "limits" });

        expect(measureService.measure).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining<Partial<MeasureArguments>>({
            configuration: expect.objectContaining<
              Partial<ResolvedCodometerConfiguration>
            >({
              inputs: buildConfiguration().inputs,
              limits: [sourceLimit],
            }),
          }),
        );
      });

      it.each([["weigh"], ["limits,weigh"], [undefined]])(
        "measures every input for --check %s",
        async (check) => {
          await measure({ check });

          expect(measureService.measure).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining<Partial<MeasureArguments>>({
              configuration: expect.objectContaining<
                Partial<ResolvedCodometerConfiguration>
              >({
                inputs: buildTwoInputs().inputs,
                limits: buildTwoInputs().limits,
              }),
            }),
          );
        },
      );
    });

    describe("--format", () => {
      it("prints the badges when the run touches no file", async () => {
        await measure();

        expect(output.stdout()).toBe("block\n");
      });

      it("falls back to the resolved configuration's format when omitted", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue({
          ...buildConfiguration(),
          format: "json",
        });

        await measure();

        expect(jsonService.render).toHaveBeenCalledWith({
          indentation: 2,
          report: { failures: [], targets: [] },
        });
      });

      it("prints what --format asked for over the configured value", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue({
          ...buildConfiguration(),
          format: "json",
        });

        await measure({ format: "markdown" });

        expect(output.stdout()).toBe("block\n");
        expect(jsonService.render).not.toHaveBeenCalled();
      });
    });

    describe("--output-json and --output-markdown", () => {
      it("writes the badge block where --output-markdown named", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([markdownOutput]),
        );

        await measure({ outputMarkdown: true });

        expect(markdownService.sync).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining<
            Partial<Parameters<MarkdownService["sync"]>[0]>
          >({
            destination: expect.objectContaining<
              Partial<ResolvedMarkdownDestination>
            >({
              path: path.resolve(process.cwd(), "README.md"),
            }),
          }),
        );
      });

      it("writes the report where --output-json named, without writing markdown too", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([jsonOutput, markdownOutput]),
        );

        await measure({ outputJson: true });

        expect(jsonService.sync).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ indentation: 2 }),
        );
        expect(markdownService.sync).not.toHaveBeenCalled();
      });

      it("produces only the sink the command line named", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([jsonOutput, markdownOutput]),
        );

        await measure({ format: "json", outputJson: true });

        expect(output.stdout()).toBe("{}\n");
        expect(jsonService.sync).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ indentation: 2 }),
        );
        expect(markdownService.sync).not.toHaveBeenCalled();
      });

      // The regression this exists for: `--output-json` alone used to make the
      // console fall back to the empty default markdown destination, silently
      // dropping every configured custom counter's badge and instance section.
      it("keeps a configured custom counter in the console badges when only --output-json was passed", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([
            jsonOutput,
            { ...markdownOutput, custom: [customStatistic] },
          ]),
        );

        await measure({ outputJson: true });

        expect(markdownService.renderBlock).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining<
            Partial<Parameters<MarkdownService["renderBlock"]>[0]>
          >({
            destination: expect.objectContaining<
              Partial<ResolvedMarkdownDestination>
            >({
              custom: [customStatistic],
            }),
          }),
        );
      });

      it("names a stale report the run was checking, and fails", async () => {
        vi.mocked(jsonService.sync).mockReturnValue(false);
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([jsonOutput]),
        );

        const run = await measure({ check: "reports" });

        expect(run.failed).toBe(true);
        expect(run.findings.stalePaths).toStrictEqual([
          expect.stringContaining("codometer-report.json"),
        ]);
        expect(run.report).toContain("Stale report");
      });
    });

    describe("what it excludes from measurement", () => {
      it("keeps every file it writes out of what it measures", async () => {
        vi.mocked(configurationService.loadConfiguration).mockResolvedValue(
          buildConfiguration([jsonOutput]),
        );

        const { start } = await measureDirectory({ outputJson: true });

        expect(measureService.measure).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ outputPaths: ["codometer-report.json"] }),
        );
        expect(start.plan?.outputPaths).toStrictEqual([
          "codometer-report.json",
        ]);
      });

      it("leaves no excluded file to announce when it writes nothing at all", async () => {
        const start = await plan();

        expect(start.plan?.outputPaths).toStrictEqual([]);
      });
    });

    describe("what it found", () => {
      it("passes a warn breach without failing the run", async () => {
        measured([buildBreach("warn")]);

        const run = await measure({ check: "limits" });

        expect(run.failed).toBe(false);
        expect(run.findings.warnings).toStrictEqual([buildBreach("warn")]);
        expect(run.findings.failing).toStrictEqual([]);
      });

      it("fails a run that gates limits on a failing breach, saying which", async () => {
        measured([buildBreach("fail")]);

        const run = await measure({ check: "limits" });

        expect(run.failed).toBe(true);
        expect(run.report).toBe("Breached size: measured 4529, limit 4000");
      });

      it("fails a run that weighs on a failing breach in a declared input, and not one that only checks limits", async () => {
        measured([{ ...buildBreach("fail"), target: "compiled" }]);

        const checkingLimits = await measure({ check: "limits" });
        const weighing = await measure({ check: "weigh" });

        expect(checkingLimits.failed).toBe(false);
        expect(weighing.failed).toBe(true);
      });

      it("does not fail a weigh run on a failing breach in the source tree", async () => {
        measured([buildBreach("fail")]);

        const run = await measure({ check: "weigh" });

        expect(run.failed).toBe(false);
        expect(run.report).toBe("");
      });

      it("fails a run that checks both on a breach in either", async () => {
        measured([{ ...buildBreach("fail"), target: "compiled" }]);

        const run = await measure({ check: "limits,weigh" });

        expect(run.failed).toBe(true);
      });

      it("does not fail a run that gates nothing on a failing breach", async () => {
        measured([buildBreach("fail")]);

        const run = await measure();

        expect(run.failed).toBe(false);
        expect(run.findings.failing).toStrictEqual([buildBreach("fail")]);
      });

      it("reports what it could not measure and fails a gating run", async () => {
        const failures = [
          { kind: "input" as const, reason: "gone", subject: "compiled" },
        ];

        vi.mocked(measureService.measure).mockReturnValue({
          failures,
          indexes: new Map(),
          inputs: [],
          limits: [],
          statistics,
        });

        const run = await measure({ check: "limits" });

        expect(run.failed).toBe(true);
        expect(run.findings.failures).toStrictEqual(failures);
        expect(run.report).toBe("Failed to measure compiled: gone");
      });

      it("reports what it could not measure without failing a bare run", async () => {
        vi.mocked(measureService.measure).mockReturnValue({
          failures: [{ kind: "input", reason: "gone", subject: "compiled" }],
          indexes: new Map(),
          inputs: [],
          limits: [],
          statistics,
        });

        const run = await measure();

        expect(run.failed).toBe(false);
        expect(run.findings.failures).toHaveLength(1);
      });

      it("counts the inputs and the breaches", async () => {
        measured([buildBreach("warn")]);

        const run = await measure();

        expect(run.findings).toStrictEqual(
          expect.objectContaining({ breachCount: 1, inputCount: 0 }),
        );
      });
    });

    describe("the working directory", () => {
      it("measures the directory it is given, not the process's", async () => {
        await measureDirectory({}, "/a");

        expect(measureService.measure).toHaveBeenCalledWith(
          expect.objectContaining({ workingDirectory: "/a" }),
        );
      });
    });
  });

  describe("listConfigurations", () => {
    it("lists to a document the host prints", async () => {
      const run = await buildService().listConfigurations(
        { config: "codometer.config.ts" },
        process.cwd(),
      );

      expect(run.document).toBe("rendered");
    });

    it("passes the limits flag through to the renderer", async () => {
      await buildService().listConfigurations(
        { config: "codometer.config.ts", limits: true },
        process.cwd(),
      );

      expect(renderConfigurationService.render).toHaveBeenCalledWith(
        expect.objectContaining({ limitsOnly: true }),
      );
    });

    it("hands the configuration it was pointed at to the walk", async () => {
      await buildService().listConfigurations(
        { config: "configuration/codometer.config.ts" },
        "/repository",
      );

      expect(listingService.describeConfigurations).toHaveBeenCalledWith({
        configurationPath: "configuration/codometer.config.ts",
        workingDirectory: "/repository",
      });
    });

    it("walks the directory the options name beneath the working directory", async () => {
      await buildService().listConfigurations(
        { config: "codometer.config.ts", directory: "packages" },
        "/repository",
      );

      expect(listingService.describeConfigurations).toHaveBeenCalledWith({
        configurationPath: "codometer.config.ts",
        workingDirectory: "/repository/packages",
      });
    });

    it("refuses a run that names no --config, naming the flag", async () => {
      await expect(
        buildService().listConfigurations({}, process.cwd()),
      ).rejects.toThrow("--config is required");
      expect(listingService.describeConfigurations).not.toHaveBeenCalled();
    });

    it("counts the configurations it could not read", async () => {
      vi.mocked(listingService.describeConfigurations).mockResolvedValue({
        described: [
          {
            configuration: undefined,
            directory: "packages/broken",
            error: "Cannot find module",
            path: "packages/broken/codometer.config.ts",
          },
        ],
        rootError: undefined,
      });

      const run = await buildService().listConfigurations(
        { config: "codometer.config.ts" },
        process.cwd(),
      );

      expect(run).toStrictEqual(
        expect.objectContaining({ configurationCount: 1, unreadableCount: 1 }),
      );
    });

    it("still renders the listing when nothing answers for the walk root", async () => {
      vi.mocked(listingService.describeConfigurations).mockResolvedValue({
        described: [],
        rootError: "needs a format",
      });

      const run = await buildService().listConfigurations(
        { config: "codometer.config.ts" },
        process.cwd(),
      );

      expect(run.rootError).toBe("needs a format");
      expect(run.document).toBe("rendered");
    });

    it("refuses a format it does not know, naming the ones it takes", async () => {
      const refused = buildService().listConfigurations(
        { config: "codometer.config.ts", format: "yaml" },
        process.cwd(),
      );

      await expect(refused).rejects.toThrow(
        UnsupportedConfigurationFormatError,
      );
      await expect(refused).rejects.toThrow(
        '--format does not accept "yaml". It takes one of json and markdown.',
      );
    });

    it("defaults the format to markdown", async () => {
      await buildService().listConfigurations(
        { config: "codometer.config.ts" },
        process.cwd(),
      );

      expect(renderConfigurationService.render).toHaveBeenCalledWith(
        expect.objectContaining({ format: "markdown" }),
      );
    });
  });

  describe("emitChanges", () => {
    const report: CodometerChangeReport = {
      failures: [],
      items: [],
      metrics: [],
      sizes: [],
      unlisted: Array.from(
        { length: 9 },
        (_, index) => `src/loose-${index}.ts`,
      ),
      unreadTypes: [],
      unweighed: [],
    };

    /** Emits to a fresh file, and returns what it holds. */
    async function emit(
      options: CompareRunOptions,
      changes = report,
    ): Promise<string> {
      const destination = path.join(
        createTemporaryDirectory("changes"),
        "section.md",
      );

      await buildService().emitChanges(
        { output: destination, ...options },
        changes,
        [],
      );

      return readFileSync(destination, "utf8").trimEnd();
    }

    it("writes what the branch changed between the markers", async () => {
      const written = await emit({});

      expect(written).toContain("<!-- codometer-changes:start -->");
      expect(written).toContain("No structural changes.");
      expect(written).toContain("loose-8.ts");
    });

    it("writes an empty file, and prints the sentence, when nothing changed", async () => {
      expect.hasAssertions();

      const nothing = { ...report, unlisted: [] };

      await expect(emit({}, nothing)).resolves.toBe("");

      await buildService().emitChanges({}, nothing, []);

      expect(output.stdout()).toContain("No structural changes.");
    });

    it("writes a failure to measure, though nothing else changed", async () => {
      expect.hasAssertions();

      const written = await emit(
        {},
        {
          ...report,
          failures: [{ project: "web", reason: "broken", subject: "size" }],
          unlisted: [],
        },
      );

      expect(written).toContain("`broken`");
    });

    it("prints the section when given no destination", async () => {
      await buildService().emitChanges({}, report, []);

      expect(output.stdout()).toContain("## ⏲️ Codometer");
    });

    it("splices the section into a markdown file, once however often", async () => {
      const markdown = path.join(
        createTemporaryDirectory("changes"),
        "description.md",
      );

      writeFileSync(markdown, "## 🌰 Summary\n\nProse.\n", "utf8");

      await buildService().emitChanges({ markdown }, report, []);
      await buildService().emitChanges({ markdown }, report, []);

      const written = readFileSync(markdown, "utf8");

      expect(written).toContain("## 🌰 Summary\n\nProse.");
      expect(written.indexOf("## 🌰 Summary")).toBeLessThan(
        written.indexOf("## ⏲️ Codometer"),
      );
      expect(written.split("<!-- codometer-changes:start -->")).toHaveLength(2);
    });

    it("ignores a valueless URL rather than rendering it as text", async () => {
      // Commander reports a flag with no value as `true`, without calling the
      // option's parser.
      const written = await emit({ baselineUrl: true, pullRequestUrl: true });

      expect(written).not.toContain("(true");
    });

    it("links names, and the baseline, where it is told to", async () => {
      const weigh = (value: number): CodometerReport => ({
        failures: [],
        targets: [
          {
            empty: false,
            files: 1,
            metrics: [
              {
                instances: null,
                limits: [],
                name: "bundle.size",
                path: "size",
                unit: "bytes",
                value,
              },
            ],
            name: "bundle",
          },
        ],
      });
      const written = await emit(
        {
          baselineUrl: "https://example.test/runs/1",
          pullRequestUrl: "https://example.test/pull/1",
        },
        {
          ...report,
          sizes: [{ after: weigh(2000), before: weigh(1000), project: "web" }],
        },
      );

      expect(written).toContain("https://example.test/pull/1");
      expect(written).toContain("[`main`](https://example.test/runs/1)");
    });

    it("counts the markers against the most characters it may hold", async () => {
      const whole = await emit({});
      const fitting = await emit({ maximumCharacters: String(whole.length) });
      const shortened = await emit({
        maximumCharacters: String(whole.length - 1),
      });

      const exceeded = vi.spyOn(DocumentsService.prototype, "emit");

      await emit({ maximumCharacters: "10" });

      expect(exceeded).toHaveBeenCalledWith(
        expect.objectContaining({ maximumCharacters: 10 }),
      );
      exceeded.mockRestore();
      expect(fitting).toBe(whole);
      expect(shortened.length).toBeLessThan(whole.length);
      expect(shortened).toContain("not listed");
    });
  });
});
