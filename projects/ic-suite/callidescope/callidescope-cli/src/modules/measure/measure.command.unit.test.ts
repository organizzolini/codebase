import path from "node:path";

import {
  AddressService,
  CallidescopeService,
  ProgramConfigurationError,
  RunService,
} from "@callidescope/core";
import { ConfigurationModule, ConfigurationService } from "@callidescope/input";
import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
} from "@callidescope/interface";
import {
  MarkdownReportService,
  MermaidReportService,
  OutputJsonService,
  OutputMarkdownService,
  ReportFindingsService,
  ReportService,
  WorkspaceReportService,
  WriteDestinationsService,
} from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode, captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { buildCallGraphResult, buildStackFrame } from "../../../testing/mocks";

import { MeasureCommand } from "./measure.command";
import { buildArgumentMessage } from "./measure.constants";

import type { UnresolvedEntryPointAddress } from "@callidescope/core";
import type {
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  ResolvedCallidescopeMarkdownOutputConfiguration,
  ResolvedCallidescopeWriteConfiguration,
} from "@callidescope/input";
import type { CallGraphResult, ProjectReport } from "@callidescope/interface";
import type { CapturedOutput } from "@codebase/testing";
import type {
  BuiltTestingModule,
  TestingModuleOptions,
} from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";
import type { MockInstance } from "vitest";

/** The workspace configuration every run must be pointed at with `--config`. */
const CONFIGURATION_PATH = "callidescope.config.ts";

/** Builds a resolved configuration with no destinations configured. */
function buildConfiguration(
  overrides: Partial<ResolvedCallidescopeConfiguration> = {},
): ResolvedCallidescopeConfiguration {
  return {
    defaultExclude: [],
    directories: [],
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
    includeHiddenFolders: false,
    limits: {
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 6,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    testFolders: ["testing"],
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
    ...overrides,
  };
}

/** Builds a markdown destination carrying nothing but the path it writes to. */
function buildDestination(
  destinationPath: string,
): ResolvedCallidescopeMarkdownOutputConfiguration {
  return {
    description: undefined,
    endMarker: "<!-- END -->",
    heading: "## 🔬 Callidescope",
    path: destinationPath,
    previewCount: 3,
    render: undefined,
    startMarker: "<!-- START -->",
    writeBlock: undefined,
  };
}

/** Builds the summary of a run that collected nothing at all. */
function buildEmptySummary(): CallGraphResult["summary"] {
  return {
    callableCount: 0,
    cyclicComponentCount: 0,
    edgeCount: 0,
    entryPointCount: 0,
    fileCount: 0,
    maximumDepth: 0,
    projectCount: 0,
    unresolvedCallCount: 0,
  };
}

/** The module the command resolves from when its services are plain mocks. */
function buildModuleOptions(): TestingModuleOptions {
  return {
    imports: [ConfigurationModule],
    mocks: [CallidescopeService, OutputJsonService, OutputMarkdownService],
    providers: buildRealProviders(),
  };
}

/** A project's own limits, taking the default depth and declaring no breadth. */
function buildProjectLimits(
  overrides: Partial<ProjectLimits> = {},
): ProjectLimits {
  return {
    maximumCallableBreadth: undefined,
    maximumCallableDepth: 6,
    maximumComponentBreadth: undefined,
    maximumComponentDepth: undefined,
    maximumDomBreadth: undefined,
    maximumDomDepth: undefined,
    path: undefined,
    ...overrides,
  };
}

/** A lookup naming every project a run reached, declaring no breadth anywhere. */
function buildProjectLimitsLookup(
  byProject: ReadonlyMap<string, ProjectLimits> = new Map(),
): ProjectLimitsLookup {
  return { byProject, workspace: buildProjectLimits() };
}

/** Builds an empty report for one named project. */
function buildProjectReport(projectName: string): ProjectReport {
  return {
    callableBreadths: [],
    projectName,
    stacks: [],
    summary: {
      callableCount: 0,
      cyclicComponentCount: 0,
      edgeCount: 0,
      entryPointCount: 0,
      fileCount: 0,
      maximumDepth: 0,
      projectCount: 1,
      unresolvedCallCount: 0,
    },
  };
}

// A deliberate misspelling: the example of a `--format` value nobody
// recognizes, which is exactly what these tests are about.
// cspell:ignore markdwon

/** Builds what the "example" project declared about its own destinations. */
function buildProjectWrite(
  destinations: Partial<ResolvedCallidescopeWriteConfiguration>,
): ReadonlyMap<string, ResolvedCallidescopeWriteConfiguration> {
  return new Map([
    [
      "example",
      {
        json: undefined,
        markdown: undefined,
        mermaid: undefined,
        ...destinations,
      },
    ],
  ]);
}

/** The real collaborators the command is built over, beside its mocked services. */
function buildRealProviders(): Provider[] {
  return [
    {
      provide: MarkdownReportService,
      useValue: new MarkdownReportService(
        new MermaidReportService(),
        new ReportService(),
        new WorkspaceReportService(),
      ),
    },
    AddressService,
    ReportFindingsService,
    RunService,
    WriteDestinationsService,
  ];
}

describe(MeasureCommand, () => {
  let command: MeasureCommand;
  let exitCode: ReturnType<typeof captureExitCode>;
  let output: CapturedOutput;
  let callidescopeService: ReturnType<typeof createMock<CallidescopeService>>;
  let configurationService: ConfigurationService;
  let loadConfigurationFile: MockInstance<
    (
      args?: LoadConfigurationArguments,
    ) => Promise<LoadedCallidescopeConfiguration>
  >;
  let logger: BuiltTestingModule<unknown>["logger"];
  let outputJsonService: ReturnType<typeof createMock<OutputJsonService>>;
  let outputMarkdownService: ReturnType<
    typeof createMock<OutputMarkdownService>
  >;

  /** Configures a report destination, the one output every mode can reach. */
  function configureJsonDestination(): void {
    stubConfiguration(
      buildConfiguration({
        write: {
          json: { indentation: 2, path: "output/report.json" },
          markdown: undefined,
          mermaid: undefined,
        },
      }),
    );
  }

  /**
   * Points the loader at a resolved configuration. Uses the file-aware load,
   * since the run's own file must be skipped.
   */
  function stubConfiguration(
    configuration: ResolvedCallidescopeConfiguration,
  ): void {
    // The facade rather than a collaborator behind it: every configuration
    // read a run makes goes through this one object, so stubbing it here is
    // stubbing the layer.
    loadConfigurationFile = vi
      .spyOn(configurationService, "loadConfigurationFile")
      .mockResolvedValue({
        authored: {},
        configuration,
        path: "/workspace/callidescope.config.ts",
      });
  }

  /** Points the trace at a result holding one stack past the limit. */
  function stubDeepStack(): void {
    stubTrace(
      buildCallGraphResult({
        deepStacks: [
          {
            depth: 9,
            entryPointKind: "orphan-root",
            frames: [],
            isLowerBound: false,
            limit: 6,
            metric: "depth",
            value: 9,
          },
        ],
      }),
    );
  }

  /**
   * Points the trace at a result holding one callable past the breadth
   * limit, and at the "example" project having declared that limit itself.
   */
  function stubWideCallable(): void {
    stubTrace(
      buildCallGraphResult({
        wideCallables: [
          {
            breadth: 5,
            callees: [],
            displayName: "example",
            id: "packages/example/src/example.ts#0",
            isLowerBound: false,
            limit: 3,
            location: {
              column: 1,
              filePath: "packages/example/src/example.ts",
              line: 1,
            },
            metric: "breadth",
            signature: undefined,
            value: 5,
          },
        ],
      }),
      buildProjectLimitsLookup(
        new Map([
          [
            "example",
            buildProjectLimits({
              maximumCallableBreadth: 3,
              path: "packages/example/callidescope.config.ts",
            }),
          ],
        ]),
      ),
    );
  }

  /** Points the trace at a prepared result. */
  function stubTrace(
    result: CallGraphResult = buildCallGraphResult(),
    projectLimits: ProjectLimitsLookup = buildProjectLimitsLookup(),
    writeByProject: ReadonlyMap<
      string,
      ResolvedCallidescopeWriteConfiguration
    > = new Map(),
  ): void {
    callidescopeService.measure.mockResolvedValue({
      callStacks: {
        callables: [],
        entryPoints: [],
        projectNames: [],
      },
      projectLimits,
      projectNames: ["example"],
      result,
      startingProjectRoots: new Map([["example", "packages/example"]]),
      unresolvedAddresses: [],
      writeByProject,
    });
  }

  /** Points the trace at a result carrying declared addresses that did not resolve. */
  function stubUnresolvedEntryPointAddresses(
    unresolvedAddresses: readonly UnresolvedEntryPointAddress[],
  ): void {
    callidescopeService.measure.mockResolvedValue({
      callStacks: {
        callables: [],
        entryPoints: [],
        projectNames: [],
      },
      projectLimits: buildProjectLimitsLookup(),
      projectNames: ["example"],
      result: buildCallGraphResult(),
      startingProjectRoots: new Map([["example", "packages/example"]]),
      unresolvedAddresses,
      writeByProject: new Map(),
    });
  }

  const originalIsTty = process.stdin.isTTY;

  beforeEach(async () => {
    callidescopeService = createMock<CallidescopeService>();
    outputJsonService = createMock<OutputJsonService>();
    outputMarkdownService = createMock<OutputMarkdownService>();
    // Not a terminal by default, so a test that does not opt into prompting
    // exercises what a scripted run gets.
    process.stdin.isTTY = false;

    const built = await buildTestingModule(MeasureCommand, {
      imports: [ConfigurationModule],
      providers: [
        { provide: CallidescopeService, useValue: callidescopeService },
        { provide: OutputJsonService, useValue: outputJsonService },
        { provide: OutputMarkdownService, useValue: outputMarkdownService },
        ...buildRealProviders(),
      ],
    });

    command = built.instance;
    logger = built.logger;
    configurationService = await built.module.resolve(ConfigurationService);
    stubConfiguration(buildConfiguration());
    stubTrace();
    output = captureOutput();
    exitCode = captureExitCode();
  });

  afterEach(() => {
    process.stdin.isTTY = originalIsTty;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MeasureCommand,
      buildModuleOptions(),
    );

    expect(instance).toBeInstanceOf(MeasureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(MeasureCommand, buildModuleOptions());
  });

  // 🎛️ Option parsing

  it("keeps the check set exactly as it was written", () => {
    expect(command.parseCheck("depth,reports")).toBe("depth,reports");
  });

  it("reads a valueless write flag as asking to write", () => {
    expect(command.parseWrite(undefined)).toBe(true);
  });

  it("keeps a written write flag as it was given", () => {
    expect(command.parseWrite(false)).toBe(false);
  });

  it("splits the directories flag on commas", () => {
    expect(command.parseDirectories("alpha, beta")).toStrictEqual([
      "alpha",
      "beta",
    ]);
  });

  it("reads an absent directories flag as every project", () => {
    expect(command.parseDirectories(undefined)).toStrictEqual([]);
  });

  it("drops empty entries from the directories flag", () => {
    expect(command.parseDirectories("alpha,,beta,")).toStrictEqual([
      "alpha",
      "beta",
    ]);
  });

  it.each([
    "parseEntryPointAddresses",
    "parseEntryPointDecorators",
    "parseExclude",
    "parseExcludeCallees",
  ] as const)("splits %s on commas", (method) => {
    expect(command[method]("alpha, beta")).toStrictEqual(["alpha", "beta"]);
  });

  // Every one of these is carried to `FlagResolutionService` as written: which
  // values a switch, a limit, or a format accepts is that one resolver's to
  // decide, so a value nobody recognizes has to reach it to be refused.
  it.each([
    ["parseConfig", "callidescope.config.ts"],
    ["parseIncludeExports", "false"],
    ["parseIncludeOrphans", "false"],
    ["parseIncludeTests", "true"],
    ["parseJson", "output/report.json"],
    ["parseMarkdown", "REPORT.md"],
    ["parseMaximumCallableBreadth", "12"],
    ["parseMaximumComponentBreadth", "8"],
    ["parseMaximumComponentDepth", "7"],
    ["parseMaximumCallableDepth", "9"],
    ["parseMaximumDomBreadth", "6"],
    ["parseMaximumDomDepth", "5"],
    ["parseMermaid", "DIAGRAM.md"],
  ] as const)("passes %s through unchanged", (method, value) => {
    expect(command[method](value)).toBe(value);
  });

  // 🏃 Running

  it("traces the workspace and prints a report", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(callidescopeService.measure).toHaveBeenCalledTimes(1);
    // One write: the report is a single rendered document now.
    expect(process.stdout.write).toHaveBeenCalledTimes(1);
  });

  it("hands the trace the limits the command line overrode", async () => {
    // The hop the original `--maximum-callable-depth` defect lived in. Both ends were
    // covered — the resolver reported the override, and `resolveLimits`
    // applied one when handed it — and the flag was still inert against every
    // gate, because nothing carried the one to the other. This is that carry.
    await command.run([], {
      config: CONFIGURATION_PATH,
      maximumCallableDepth: "3",
    });

    expect(callidescopeService.measure).toHaveBeenCalledWith(
      expect.objectContaining({ limitOverrides: { maximumCallableDepth: 3 } }),
    );
  });

  it("hands the trace no overrides when no limit flag was written", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(callidescopeService.measure).toHaveBeenCalledWith(
      expect.objectContaining({ limitOverrides: {} }),
    );
  });

  it("hands the trace configured render-limit overrides", async () => {
    stubConfiguration(
      buildConfiguration({
        limits: {
          maximumCallableBreadth: undefined,
          maximumCallableDepth: 6,
          maximumComponentBreadth: 8,
          maximumComponentDepth: 7,
          maximumDomBreadth: 6,
          maximumDomDepth: 5,
        },
      }),
    );

    await command.run([], {
      config: CONFIGURATION_PATH,
      maximumComponentBreadth: "4",
      maximumComponentDepth: "3",
      maximumDomBreadth: "2",
      maximumDomDepth: "1",
    });

    expect(callidescopeService.measure).toHaveBeenCalledWith(
      expect.objectContaining({
        limitOverrides: {
          maximumComponentBreadth: 4,
          maximumComponentDepth: 3,
          maximumDomBreadth: 2,
          maximumDomDepth: 1,
        },
      }),
    );
  });

  it("refuses an argument rather than ignoring it", async () => {
    await command.run(["deep"], { config: CONFIGURATION_PATH });

    expect(callidescopeService.measure).not.toHaveBeenCalled();
    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected the command line",
      undefined,
      {
        reason: buildArgumentMessage("deep"),
      },
    );
  });

  it("logs the start of a trace with the working directory as its root", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.debug).toHaveBeenCalledWith(
      "🔬 Starting a call-stack trace",
      undefined,
      {
        format: undefined,
        workspaceRoot: process.cwd(),
      },
    );
  });

  it("logs the workspace it traces", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.info).toHaveBeenCalledWith(
      "🔬 Tracing a workspace",
      undefined,
      {
        workspaceRoot: process.cwd(),
      },
    );
  });

  it("logs a summary of the analysis, naming the depth as traced rather than as one project's", async () => {
    stubDeepStack();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.info).toHaveBeenCalledWith(
      "🔬 Finished an analysis",
      undefined,
      {
        callableCount: 1,
        edgeCount: 0,
        entryPointCount: 0,
        maximumDepthTraced: 0,
      },
    );
  });

  it("logs the finish of a trace with its findings", async () => {
    stubDeepStack();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.info).toHaveBeenCalledWith(
      "🔬 Finished a call-stack trace",
      undefined,
      {
        deepStackCount: 1,
        staleReportCount: 0,
        wideCallableCount: 0,
      },
    );
  });

  it("prints markdown by default", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    const printed = output.stdout();

    expect(printed).toContain("# 🔬 Callidescope");
    expect(printed).toContain("| Measure | Value |");
  });

  it("prints json when the format flag asks for it", async () => {
    outputJsonService.buildReport.mockReturnValue('{"summary":{}}\n');

    await command.run([], { config: CONFIGURATION_PATH, format: "json" });

    expect(outputJsonService.buildReport).toHaveBeenCalledTimes(1);
  });

  // Carried through as written rather than narrowed here: which formats exist
  // is the resolver's to decide, and a value nobody recognizes has to reach it
  // to be refused rather than be rewritten to markdown on the way.
  it.each([
    ["json", "json"],
    ["markdown", "markdown"],
    ["mermaid", "mermaid"],
    [undefined, undefined],
    ["nonsense", "nonsense"],
  ] as const)("carries the format flag %s through as %s", (value, expected) => {
    expect(command.parseFormat(value)).toBe(expected);
  });

  it("refuses a format nobody recognizes rather than printing markdown", async () => {
    await command.run([], { config: CONFIGURATION_PATH, format: "markdwon" });

    expect(exitCode()).toBe(1);
    expect(output.stdout()).toBe("");
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected the command line",
      undefined,
      {
        reasons: [
          '--format does not accept "markdwon". It takes one of "markdown", "mermaid", "json".',
        ],
      },
    );
  });

  it("prints a diagram when the format flag asks for mermaid", async () => {
    stubTrace(
      buildCallGraphResult({
        deepStacks: [
          {
            depth: 2,
            entryPointKind: "decorated-method",
            frames: [
              buildStackFrame({ displayName: "Resolver.read", id: "a" }),
              buildStackFrame({ displayName: "Service.load", id: "b" }),
            ],
            isLowerBound: false,
            limit: 1,
            metric: "depth",
            value: 2,
          },
        ],
      }),
    );

    await command.run([], { config: CONFIGURATION_PATH, format: "mermaid" });

    const printed = output.stdout();

    expect(printed).toContain("```mermaid");
    expect(printed).toContain("flowchart LR");
    expect(printed).toContain("n0 --> n1");
  });

  it("writes the diagram destination alongside the markdown one", async () => {
    const destination = {
      description: undefined,
      endMarker: "<!-- END -->",
      heading: "# 🔬 Callidescope",
      path: "DIAGRAM.md",
      previewCount: 3,
      render: undefined,
      startMarker: "<!-- START -->",
      writeBlock: undefined,
    };

    stubConfiguration(
      buildConfiguration({
        testFolders: ["testing"],
        write: {
          json: undefined,
          markdown: { ...destination, path: "REPORT.md" },
          mermaid: destination,
        },
      }),
    );
    outputMarkdownService.sync.mockReturnValue(true);

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    const written = outputMarkdownService.sync.mock.calls.map(
      ([call]) => call.destination.path,
    );

    expect(written).toStrictEqual(["REPORT.md", "DIAGRAM.md"]);
  });

  // The report reads first, and each destination's own log line follows it.
  it("prints the report before it writes any destination", async () => {
    stubConfiguration(
      buildConfiguration({
        testFolders: ["testing"],
        write: {
          json: undefined,
          markdown: buildDestination("REPORT.md"),
          mermaid: undefined,
        },
      }),
    );
    let printedBeforeWriting = "";

    outputMarkdownService.sync.mockImplementation(() => {
      printedBeforeWriting = output.stdout();
      return true;
    });

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(printedBeforeWriting).toContain("# 🔬 Callidescope");
  });

  it("draws the stacks in the diagram destination and prints them in the other", async () => {
    const destination = {
      description: undefined,
      endMarker: "<!-- END -->",
      heading: "# 🔬 Callidescope",
      path: "DIAGRAM.md",
      previewCount: 3,
      render: undefined,
      startMarker: "<!-- START -->",
      writeBlock: undefined,
    };

    stubConfiguration(
      buildConfiguration({
        testFolders: ["testing"],
        write: {
          json: undefined,
          markdown: { ...destination, path: "REPORT.md" },
          mermaid: destination,
        },
      }),
    );
    outputMarkdownService.sync.mockReturnValue(true);
    stubTrace(
      buildCallGraphResult({
        deepStacks: [
          {
            depth: 2,
            entryPointKind: "decorated-method",
            frames: [
              buildStackFrame({ displayName: "Resolver.read", id: "a" }),
              buildStackFrame({ displayName: "Service.load", id: "b" }),
            ],
            isLowerBound: false,
            limit: 1,
            metric: "depth",
            value: 2,
          },
        ],
      }),
    );

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    const [report, diagram] = outputMarkdownService.sync.mock.calls.map(
      ([call]) => call.content,
    );

    expect(report).toContain("```text");
    expect(report).not.toContain("```mermaid");
    expect(diagram).toContain("```mermaid");
  });

  it("writes a project's own declared markdown destination", async () => {
    outputMarkdownService.sync.mockReturnValue(true);
    stubTrace(
      buildCallGraphResult({ projects: [buildProjectReport("example")] }),
      buildProjectLimitsLookup(),
      buildProjectWrite({ markdown: buildDestination("docs/CALLS.md") }),
    );

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    const written = outputMarkdownService.sync.mock.calls.map(
      ([call]) => call.destination.path,
    );

    expect(written).toStrictEqual([
      path.join("packages/example", "docs/CALLS.md"),
    ]);
  });

  it("draws the stacks in a project's own declared mermaid destination", async () => {
    outputMarkdownService.sync.mockReturnValue(true);
    stubTrace(
      buildCallGraphResult({
        projects: [
          {
            ...buildProjectReport("example"),
            stacks: [
              {
                depth: 2,
                entryPointKind: "decorated-method",
                frames: [
                  buildStackFrame({ displayName: "Resolver.read", id: "a" }),
                  buildStackFrame({ displayName: "Service.load", id: "b" }),
                ],
                isLowerBound: false,
              },
            ],
          },
        ],
      }),
      buildProjectLimitsLookup(),
      buildProjectWrite({
        markdown: buildDestination("README.md"),
        mermaid: buildDestination("DIAGRAM.md"),
      }),
    );

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    const [report, diagram] = outputMarkdownService.sync.mock.calls.map(
      ([call]) => call.content,
    );

    expect(report).toContain("```text");
    expect(diagram).toContain("```mermaid");
  });

  it("fails when a project's own declared destination is stale in check mode", async () => {
    outputMarkdownService.sync.mockReturnValue(false);
    stubTrace(
      buildCallGraphResult({ projects: [buildProjectReport("example")] }),
      buildProjectLimitsLookup(),
      buildProjectWrite({ markdown: buildDestination("README.md") }),
    );

    await command.run([], { check: "reports", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("leaves the exit code alone when nothing was found", async () => {
    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBeUndefined();
  });

  it("fails when a stack exceeded the limit", async () => {
    stubDeepStack();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names a stack that is too deep as its own finding", async () => {
    stubDeepStack();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    // Never worded as staleness: one says the code calls too far down, the
    // other says the checkout has not caught up, and they are fixed
    // differently.
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found call stacks too deep",
      undefined,
      expect.objectContaining({ count: 1, deepest: 9 }),
    );
  });

  it("passes over a stack that is too deep when only reports are checked", async () => {
    stubDeepStack();

    await command.run([], { check: "reports", config: CONFIGURATION_PATH });

    expect(exitCode()).toBeUndefined();
  });

  // 🌐 The breadth gate

  it("fails when a callable exceeded the breadth limit", async () => {
    stubWideCallable();

    await command.run([], { check: "breadth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names a callable that calls too much directly as its own finding", async () => {
    stubWideCallable();

    await command.run([], { check: "breadth", config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found callables calling too much directly",
      undefined,
      expect.objectContaining({ count: 1, widest: 5 }),
    );
  });

  it("passes over a wide callable when only depth is checked", async () => {
    stubWideCallable();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBeUndefined();
  });

  it("does not let a project's own breadth limit gate a run that only writes", async () => {
    stubTrace(
      buildCallGraphResult(),
      buildProjectLimitsLookup(
        new Map([
          [
            "example",
            buildProjectLimits({
              maximumCallableBreadth: 3,
              path: "packages/example/callidescope.config.ts",
            }),
          ],
        ]),
      ),
    );

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(callidescopeService.measure).toHaveBeenCalledTimes(1);
    expect(exitCode()).toBeUndefined();
  });

  it("gates breadth for a project that declared a limit alongside one that did not", async () => {
    // The easy way to get this wrong: refusing the whole run because
    // "packages/undeclared" named no limit, instead of noticing that
    // "example" named one and letting the run through to judge it.
    stubTrace(
      buildCallGraphResult({
        wideCallables: [
          {
            breadth: 5,
            callees: [],
            displayName: "example",
            id: "packages/example/src/example.ts#0",
            isLowerBound: false,
            limit: 3,
            location: {
              column: 1,
              filePath: "packages/example/src/example.ts",
              line: 1,
            },
            metric: "breadth",
            signature: undefined,
            value: 5,
          },
        ],
      }),
      buildProjectLimitsLookup(
        new Map([
          [
            "example",
            buildProjectLimits({
              maximumCallableBreadth: 3,
              path: "packages/example/callidescope.config.ts",
            }),
          ],
          ["packages/undeclared", buildProjectLimits()],
        ]),
      ),
    );

    await command.run([], { check: "breadth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Found callables calling too much directly",
      undefined,
      expect.objectContaining({ count: 1, widest: 5 }),
    );
  });

  // 🕳️ A run that traced nothing

  it("fails a run that collected no callables at all", async () => {
    // What an aborted trace looks like from here, and what used to exit 0:
    // the whole workspace produced nothing, so every gate above passed for
    // having nothing to judge.
    stubTrace(buildCallGraphResult({ summary: buildEmptySummary() }));

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names an empty trace as its own finding", async () => {
    stubTrace(buildCallGraphResult({ summary: buildEmptySummary() }));

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith("🔬 Traced nothing", undefined, {
      projectCount: 0,
    });
  });

  it("fails a run that traced nothing even when no check was asked for", async () => {
    // Not something `--check` turns on: a bare `--write` that traced nothing
    // would otherwise publish an empty report over a real one.
    stubTrace(buildCallGraphResult({ summary: buildEmptySummary() }));

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  // 🚧 A project that could not be read

  /** Points the trace at a project whose configuration will not parse. */
  function stubUnreadableProject(): void {
    callidescopeService.measure.mockImplementation(() => {
      throw new ProgramConfigurationError({
        configurationPath: "packages/broken/tsconfig.json",
        messages: ["Argument for '--target' option must be: 'es6'"],
      });
    });
  }

  it("fails a run whose trace hit a project it could not read", async () => {
    stubUnreadableProject();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names the project it could not read", async () => {
    stubUnreadableProject();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project it could not read",
      undefined,
      {
        reason:
          "Could not read packages/broken/tsconfig.json: Argument for '--target' option must be: 'es6'",
      },
    );
  });

  it("writes no destination when a project could not be read", async () => {
    // The whole reason this ends the trace rather than stepping over it:
    // destinations are written before findings are weighed, so a partial
    // graph would be published and only then reported as a failure.
    configureJsonDestination();
    stubUnreadableProject();

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(exitCode()).toBe(1);
  });

  // 🚧 A project configuration that was refused

  /** Points the trace at a project configuration reading raised. */
  function stubUnreadableProjectConfiguration(): void {
    callidescopeService.measure.mockImplementation(() => {
      throw new ProjectConfigurationError({
        cause: new Error("Unexpected token"),
        configurationPath: "packages/broken/callidescope.config.ts",
        project: "broken",
      });
    });
  }

  /** Points the trace at a project configuration setting a workspace-only field. */
  function stubDisallowedProjectConfigurationField(): void {
    callidescopeService.measure.mockImplementation(() => {
      throw new ProjectConfigurationFieldNotPermittedError({
        field: "write.json",
        permittedFields:
          "entryPoints, exclude, limits, write.markdown, and write.mermaid",
        project: "broken",
      });
    });
  }

  it("fails a run whose trace hit a project configuration it could not read", async () => {
    stubUnreadableProjectConfiguration();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names the project configuration it could not read", async () => {
    stubUnreadableProjectConfiguration();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          "Failed to read the callidescope configuration for broken at packages/broken/callidescope.config.ts: Unexpected token",
      },
    );
  });

  it("writes no destination when a project configuration could not be read", async () => {
    configureJsonDestination();
    stubUnreadableProjectConfiguration();

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(exitCode()).toBe(1);
  });

  it("fails a run whose trace hit a project configuration setting a field it may not", async () => {
    stubDisallowedProjectConfigurationField();

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names the project configuration field it may not set", async () => {
    stubDisallowedProjectConfigurationField();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          "broken sets write.json, which only the workspace configuration may set. A project configuration may set entryPoints, exclude, limits, write.markdown, and write.mermaid.",
      },
    );
  });

  // 🚧 A declared entry point that failed to resolve

  it("fails a run whose trace declared an address that resolved to nothing", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/gone.service.ts#GoneService.run",
        projectName: "broken",
        resolution: { kind: "not-found" },
      },
    ]);

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("names the project and the address of a declared entry point that resolves to nothing", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/gone.service.ts#GoneService.run",
        projectName: "broken",
        resolution: { kind: "not-found" },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          'broken declares an entryPoints.addresses entry that resolves to nothing: "packages/broken/src/gone.service.ts#GoneService.run". Check the file path and the qualified name callidescope prints for it in a stack.',
      },
    );
  });

  it("prints every candidate with its line for a declared address that names more than one callable", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/handlers.ts#handle",
        projectName: "broken",
        resolution: {
          candidates: [
            {
              id: "packages/broken/src/handlers.ts#120",
              location: {
                column: 3,
                filePath: "packages/broken/src/handlers.ts",
                line: 12,
              },
            },
            {
              id: "packages/broken/src/handlers.ts#340",
              location: {
                column: 3,
                filePath: "packages/broken/src/handlers.ts",
                line: 34,
              },
            },
          ],
          kind: "ambiguous",
        },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          'broken declares an entryPoints.addresses entry that matches more than one declaration: "packages/broken/src/handlers.ts#handle". Candidates: packages/broken/src/handlers.ts#handle:12, packages/broken/src/handlers.ts#handle:34. Add ":<line>" to the address to pick one.',
      },
    );
  });

  it("names the column of each candidate when an ambiguous address's candidates share a line", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/handlers.ts#handle:12",
        projectName: "broken",
        resolution: {
          candidates: [
            {
              id: "packages/broken/src/handlers.ts#120",
              location: {
                column: 3,
                filePath: "packages/broken/src/handlers.ts",
                line: 12,
              },
            },
            {
              id: "packages/broken/src/handlers.ts#148",
              location: {
                column: 31,
                filePath: "packages/broken/src/handlers.ts",
                line: 12,
              },
            },
          ],
          kind: "ambiguous",
        },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          'broken declares an entryPoints.addresses entry that matches more than one declaration: "packages/broken/src/handlers.ts#handle:12". Candidates: packages/broken/src/handlers.ts#handle:12 (column 3), packages/broken/src/handlers.ts#handle:12 (column 31). Two declarations on one line cannot be told apart by ":<line>" — rename one, or name a different callable.',
      },
    );
  });

  it("names the project for an invalid address that project declared", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "not-an-address",
        projectName: "broken",
        resolution: { kind: "invalid", reason: 'It needs a "#".' },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          'broken declares an invalid entryPoints.addresses entry. It needs a "#".',
      },
    );
  });

  it("names the workspace configuration for an invalid address it declared, alongside every other unresolved address", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "not-an-address",
        projectName: undefined,
        resolution: {
          kind: "invalid",
          reason:
            '"not-an-address" is not a callable address. It needs a file path and a qualified name joined by "#", as in "src/foo.service.ts#FooService.bar", optionally followed by ":<line>" to disambiguate.',
        },
      },
      {
        address: "packages/broken/src/gone.service.ts#GoneService.run",
        projectName: "broken",
        resolution: { kind: "not-found" },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected a project configuration",
      undefined,
      {
        reason:
          '2 declared entry points did not resolve. (1) the workspace configuration declares an invalid entryPoints.addresses entry. "not-an-address" is not a callable address. It needs a file path and a qualified name joined by "#", as in "src/foo.service.ts#FooService.bar", optionally followed by ":<line>" to disambiguate. (2) broken declares an entryPoints.addresses entry that resolves to nothing: "packages/broken/src/gone.service.ts#GoneService.run". Check the file path and the qualified name callidescope prints for it in a stack.',
      },
    );
  });

  it("writes no destination when a declared entry point does not resolve", async () => {
    configureJsonDestination();
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/gone.service.ts#GoneService.run",
        projectName: "broken",
        resolution: { kind: "not-found" },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(exitCode()).toBe(1);
  });

  it("logs the start and the analysis before refusing a declared entry point, then prints nothing", async () => {
    stubUnresolvedEntryPointAddresses([
      {
        address: "packages/broken/src/gone.service.ts#GoneService.run",
        projectName: "broken",
        resolution: { kind: "not-found" },
      },
    ]);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(logger.info).toHaveBeenNthCalledWith(
      1,
      "🔬 Tracing a workspace",
      undefined,
      {
        workspaceRoot: process.cwd(),
      },
    );
    expect(logger.info).toHaveBeenNthCalledWith(
      2,
      "🔬 Finished an analysis",
      undefined,
      expect.objectContaining({ callableCount: 1 }),
    );
    expect(logger.info).toHaveBeenCalledTimes(2);
    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(output.stdout()).toBe("");
  });

  it("refuses a command line before logging any start", async () => {
    await command.run([], { check: "limits", config: CONFIGURATION_PATH });

    expect(logger.debug).not.toHaveBeenCalled();
    expect(logger.info).not.toHaveBeenCalled();
    expect(output.stdout()).toBe("");
  });

  it("leaves a run whose declared addresses all resolve unaffected", async () => {
    stubUnresolvedEntryPointAddresses([]);

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(exitCode()).toBeUndefined();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("reads no destination when only depth is checked", async () => {
    configureJsonDestination();
    // The committed report is out of date, which is what a pull request whose
    // call graph has moved looks like. The depth gate has no opinion about it.
    outputJsonService.sync.mockReturnValue(false);

    await command.run([], { check: "depth", config: CONFIGURATION_PATH });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(exitCode()).toBeUndefined();
  });

  it("leaves every configured destination alone on a bare run", async () => {
    configureJsonDestination();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
  });

  it("fails a bare run on a stack that is too deep", async () => {
    stubDeepStack();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("fails a bare run on a callable past its breadth limit", async () => {
    stubWideCallable();

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("does not look for stale reports on a bare run", async () => {
    configureJsonDestination();
    outputJsonService.sync.mockReturnValue(false);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(exitCode()).toBeUndefined();
  });

  it("judges no limit on --write alone", async () => {
    stubDeepStack();
    stubWideCallable();

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(exitCode()).toBeUndefined();
  });

  it("writes and judges the limits when both --check and --write are given", async () => {
    configureJsonDestination();
    stubDeepStack();

    await command.run([], {
      check: "depth",
      config: CONFIGURATION_PATH,
      write: true,
    });

    expect(outputJsonService.sync).toHaveBeenCalledTimes(1);
    expect(exitCode()).toBe(1);
  });

  it("refuses a check flag carrying no value", async () => {
    await command.run([], { check: true, config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("refuses --directories naming none, rather than tracing every project", async () => {
    await command.run([], { config: CONFIGURATION_PATH, directories: [] });

    expect(exitCode()).toBe(1);
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("refuses an empty check set", async () => {
    await command.run([], { check: "", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("refuses a check name it does not accept, and says what it takes", async () => {
    await command.run([], { check: "limits", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🔬 Rejected the command line",
      undefined,
      {
        reasons: [
          `--check does not accept "limits". It takes a comma-separated set drawn from "breadth" and "depth" and "component-depth" and "component-breadth" and "dom-depth" and "dom-breadth" and "reports", as in "--check breadth,depth,component-depth,component-breadth,dom-depth,dom-breadth,reports".`,
        ],
      },
    );
  });

  it("refuses writing and checking reports in one run", async () => {
    await command.run([], {
      check: "reports",
      config: CONFIGURATION_PATH,
      write: true,
    });

    expect(exitCode()).toBe(1);
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("writes a JSON report when a path is configured", async () => {
    stubConfiguration(
      buildConfiguration({
        write: {
          json: { indentation: 2, path: "output/report.json" },
          markdown: undefined,
          mermaid: undefined,
        },
      }),
    );
    outputJsonService.sync.mockReturnValue(true);

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync).toHaveBeenCalledTimes(1);
  });

  // A path flag changes the path and nothing beside it: a configured
  // indentation survived nothing at all when the destination was re-resolved
  // from the path alone.
  it("prefers the JSON path a flag names while keeping the configured indentation", async () => {
    stubConfiguration(
      buildConfiguration({
        write: {
          json: { indentation: 4, path: "output/report.json" },
          markdown: undefined,
          mermaid: undefined,
        },
      }),
    );
    outputJsonService.sync.mockReturnValue(true);

    await command.run([], {
      config: CONFIGURATION_PATH,
      json: "flagged.json",
      write: true,
    });

    expect(outputJsonService.sync.mock.calls[0]?.[0].destination).toStrictEqual(
      {
        indentation: 4,
        path: "flagged.json",
      },
    );
  });

  it("prefers the markdown path a flag names while keeping every other property", async () => {
    stubConfiguration(
      buildConfiguration({
        testFolders: ["testing"],
        write: {
          json: undefined,
          markdown: {
            description: "What the run found.",
            endMarker: "<!-- END -->",
            heading: "# 🔬 Configured",
            path: "docs/report.md",
            previewCount: 3,
            render: undefined,
            startMarker: "<!-- START -->",
            writeBlock: undefined,
          },
          mermaid: undefined,
        },
      }),
    );
    outputMarkdownService.sync.mockReturnValue(true);

    await command.run([], {
      config: CONFIGURATION_PATH,
      markdown: "flagged.md",
      write: true,
    });

    expect(
      outputMarkdownService.sync.mock.calls[0]?.[0].destination,
    ).toStrictEqual({
      description: "What the run found.",
      endMarker: "<!-- END -->",
      heading: "# 🔬 Configured",
      path: "flagged.md",
      previewCount: 3,
      render: undefined,
      startMarker: "<!-- START -->",
      writeBlock: undefined,
    });
  });

  // A flag may change where a declared report goes and may not ask for a
  // report the configuration never declared, which is the precedence rule
  // itself.
  it.each([
    ["--json", { json: "flagged.json", write: true }, "write.json"],
    ["--markdown", { markdown: "flagged.md", write: true }, "write.markdown"],
  ])(
    "refuses %s when the configuration declares no such destination",
    async (flag, options, field) => {
      await command.run([], { ...options, config: CONFIGURATION_PATH });

      expect(exitCode()).toBe(1);
      expect(outputJsonService.sync).not.toHaveBeenCalled();
      expect(outputMarkdownService.sync).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledWith(
        "🔬 Rejected the command line",
        undefined,
        {
          reasons: [
            `${flag} overrides a destination the configuration does not declare. ` +
              `Add \`${field}\` to the configuration this run reads, then use ${flag} to send it somewhere else.`,
          ],
        },
      );
    },
  );

  it("writes nothing when no destination is configured", async () => {
    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync).not.toHaveBeenCalled();
    expect(outputMarkdownService.sync).not.toHaveBeenCalled();
  });

  it("fails when a configured report is stale in check mode", async () => {
    stubConfiguration(
      buildConfiguration({
        write: {
          json: { indentation: 2, path: "output/report.json" },
          markdown: undefined,
          mermaid: undefined,
        },
      }),
    );
    outputJsonService.sync.mockReturnValue(false);

    await command.run([], { check: "reports", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("fails when a configured markdown block is stale in check mode", async () => {
    stubConfiguration(
      buildConfiguration({
        testFolders: ["testing"],
        write: {
          json: undefined,
          markdown: {
            description: undefined,
            endMarker: "<!-- END -->",
            heading: "# 🔬 Callidescope",
            path: "REPORT.md",
            previewCount: 3,
            render: undefined,
            startMarker: "<!-- START -->",
            writeBlock: undefined,
          },
          mermaid: undefined,
        },
      }),
    );
    outputMarkdownService.sync.mockReturnValue(false);

    await command.run([], { check: "reports", config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
  });

  it("does not force check mode on a plain run", async () => {
    // Calling the parser again here would turn every run into a check, which
    // is why `run` reads the raw option instead.
    stubConfiguration(
      buildConfiguration({
        write: {
          json: { indentation: 2, path: "output/report.json" },
          markdown: undefined,
          mermaid: undefined,
        },
      }),
    );
    outputJsonService.sync.mockReturnValue(true);

    await command.run([], { config: CONFIGURATION_PATH, write: true });

    expect(outputJsonService.sync.mock.calls[0]?.[0].check).toBe(false);
  });

  it("traces only the directories a flag named", async () => {
    await command.run([], {
      config: CONFIGURATION_PATH,
      directories: ["alpha"],
    });

    expect(
      callidescopeService.measure.mock.calls[0]?.[0].directories,
    ).toStrictEqual(["alpha"]);
  });

  // Resolved against the working directory the run was started in, so the
  // loader is never left to guess which directory a relative path meant.
  it("loads the configuration file a flag named", async () => {
    await command.run([], { config: "custom.config.ts" });

    expect(loadConfigurationFile.mock.calls[0]?.[0]?.configurationPath).toBe(
      path.resolve(process.cwd(), "custom.config.ts"),
    );
  });

  // 🗣️ Prompting

  it("prompts for a format when it was left off, at a terminal", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForSelect").mockResolvedValue("json");
    outputJsonService.buildReport.mockReturnValue("{}");

    await command.run([], { config: CONFIGURATION_PATH });

    expect(configurationService.promptForSelect).toHaveBeenCalledWith({
      choices: ["markdown", "mermaid", "json"],
      message: "Which output format?",
      subject: "An output format (--format)",
    });
    // The prompted format reached `run` through the resolved options: json
    // routes through the JSON report rather than the markdown one.
    expect(outputJsonService.buildReport).toHaveBeenCalledTimes(1);
  });

  it("does not prompt for a format that was already given", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForSelect");

    await command.run([], { config: CONFIGURATION_PATH, format: "mermaid" });

    expect(configurationService.promptForSelect).not.toHaveBeenCalled();
  });

  // The configuration declares a format, so a scripted run keeps working
  // rather than being refused over a flag it has never had to pass.
  it("traces without prompting for a format when stdin is not a terminal", async () => {
    vi.spyOn(configurationService, "promptForSelect");

    await command.run([], { config: CONFIGURATION_PATH });

    expect(configurationService.promptForSelect).not.toHaveBeenCalled();
    expect(callidescopeService.measure).toHaveBeenCalledTimes(1);
    expect(exitCode()).toBeUndefined();
  });

  // Escape at the prompt resolves it with nothing, which the input service
  // reports as a refused command line rather than a crash.
  it("reports a cancelled format prompt as a refused command line", async () => {
    process.stdin.isTTY = true;
    vi.spyOn(configurationService, "promptForSelect").mockRejectedValue(
      new InputError("An output format (--format) was not answered."),
    );

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected the command line",
      undefined,
      { reasons: ["An output format (--format) was not answered."] },
    );
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  // A file that is not there is the reader's to fix, not a crash with a stack.
  it("reports a missing configuration file as a refused configuration", async () => {
    const error = new ConfigurationFileNotFoundError(
      "/workspace/callidescope.config.ts",
    );

    loadConfigurationFile.mockRejectedValue(error);

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔬 Rejected a project configuration",
      undefined,
      { reason: error.message },
    );
    expect(logger.debug).not.toHaveBeenCalled();
    expect(output.stdout()).toBe("");
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  it("reports a missing configuration path as a refused command line", async () => {
    vi.spyOn(configurationService, "resolveFormatOption").mockRejectedValue(
      new ConfigurationPathRequiredError("--config"),
    );

    await command.run([], { config: CONFIGURATION_PATH });

    expect(exitCode()).toBe(1);
    expect(callidescopeService.measure).not.toHaveBeenCalled();
  });

  // A genuine failure keeps its stack rather than being reported to the
  // reader as a command line they mistyped.
  it("lets a failure that is not a refused command line propagate", async () => {
    callidescopeService.measure.mockImplementation(() => {
      throw new Error("Trace failed.");
    });

    await expect(
      command.run([], { config: CONFIGURATION_PATH }),
    ).rejects.toThrow("Trace failed.");
  });
});
