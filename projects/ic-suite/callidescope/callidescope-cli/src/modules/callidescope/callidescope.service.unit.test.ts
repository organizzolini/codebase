import {
  AddressService,
  CallableBreadthService,
  CallableGraphService,
  CallablePathsService,
  ComponentChildrenService,
  ComponentGraphService,
  ComponentMeasurementService,
  ComponentTemplatesService,
  ComponentTreeService,
  DocumentationService,
  DomGraphService,
  DomMeasurementService,
  DomTreeService,
  EntriesService,
  GraphDepthService,
  GraphService,
  ReportBuilderService,
  SignaturesService,
  StronglyConnectedComponentsService,
} from "@callidescope/core";
import { ConfigurationModule, ConfigurationService } from "@callidescope/input";
import { ProjectReportsService } from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ANALYSIS_MODULES } from "../../../testing/modules";
import {
  buildFixtureProgram,
  buildFixtureServices,
  collectFixtureCallables,
  FIXTURE_ROOT,
} from "../../../testing/programs";

import { CallidescopeService } from "./callidescope.service";

import type { FixtureServices } from "../../../testing/programs";
import type { LoadedProjectConfiguration } from "@callidescope/input";
import type {
  CallGraphResult,
  CallidescopeLimits,
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/interface";
import type { LoggerService } from "@codebase/observability";
import type { DeepMocked } from "@golevelup/ts-vitest";

/** The real configuration facade, resolved once by `beforeAll` below. */
let configurationService: ConfigurationService;
let componentTemplatesService: ComponentTemplatesService;

/** Analyzes in-memory files end to end, short of reading the disk. */
function analyze(args: {
  configuration?: ResolvedCallidescopeConfiguration;
  files: Record<string, string>;
  projectLimits?: ProjectLimitsLookup;
}): CallGraphResult {
  const projectProgram = buildFixtureProgram(args.files);
  const fixture = buildFixtureServices({ projectProgram });
  const collection = collectFixtureCallables({
    projectProgram,
    services: fixture,
  });
  const configuration = args.configuration ?? buildConfiguration();

  return buildSubject({ fixture }).analyze({
    callablesById: collection.byId,
    collection,
    configuration,
    entryPointsByProject: new Map(),
    fileCount: collection.fileCount,
    fileCountByProject: collection.fileCountByProject,
    projectCount: 1,
    projectLimits:
      args.projectLimits ??
      resolveLimits({ workspaceConfiguration: configuration }),
    projectNames: ["example"],
    workspaceRoot: FIXTURE_ROOT,
  }).result;
}

/** Builds a resolved configuration with the defaults this suite assumes. */
function buildConfiguration(
  overrides: Partial<ResolvedCallidescopeConfiguration> = {},
): ResolvedCallidescopeConfiguration {
  return {
    directories: [],
    entryPoints: {
      addresses: [],
      decorators: ["Command", "Get"],
      includeExportedFunctions: true,
      includeOrphans: true,
      includeTests: true,
    },
    exclude: [],
    excludeCallees: [],
    excludeFrom: [],
    limits: {
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 2,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
    ...overrides,
  };
}

/** Wires a `CallidescopeService` to fixture collaborators. */
function buildSubject(args: {
  entryPointsService?: EntriesService;
  fixture: FixtureServices;
  logger?: DeepMocked<LoggerService>;
}): CallidescopeService {
  const stronglyConnectedComponentsService =
    new StronglyConnectedComponentsService();
  const depthService = new GraphDepthService();
  const childrenService = new ComponentChildrenService();
  const componentGraphService = new ComponentGraphService(
    depthService,
    stronglyConnectedComponentsService,
  );
  const domGraphService = new DomGraphService(
    stronglyConnectedComponentsService,
  );

  return new CallidescopeService(
    args.fixture.callables,
    args.fixture.hierarchy,
    args.entryPointsService ??
      new EntriesService(new AddressService(), createMock<LoggerService>()),
    args.fixture.external,
    args.fixture.fileFilter,
    new GraphService(
      new CallableGraphService(
        new CallableBreadthService(),
        depthService,
        stronglyConnectedComponentsService,
      ),
      componentGraphService,
      new ComponentMeasurementService(
        componentGraphService,
        new ComponentTreeService(childrenService),
      ),
      componentTemplatesService,
      domGraphService,
      new DomMeasurementService(
        domGraphService,
        new DomTreeService(childrenService),
      ),
      args.fixture.edges,
    ),
    args.fixture.programService,
    createMock<ConfigurationService>(),
    new ProjectReportsService(),
    new ReportBuilderService(
      new CallablePathsService(
        new DocumentationService(),
        new SignaturesService(),
      ),
      new SignaturesService(),
    ),
    args.fixture.workspace,
    args.logger ?? createMock<LoggerService>(),
  );
}

/**
 * Resolves limits through the real resolver, so tests cannot disagree with the tool's inheritance rules.
 */
function resolveLimits(args: {
  projectConfigurations?: readonly LoadedProjectConfiguration[];
  workspaceAuthoredLimits?: CallidescopeLimits | undefined;
  workspaceConfiguration?: ResolvedCallidescopeConfiguration;
}): ProjectLimitsLookup {
  return configurationService.resolveLimits({
    projectConfigurations: args.projectConfigurations ?? [],
    projects: ["example"],
    workspaceAuthoredLimits: args.workspaceAuthoredLimits,
    workspaceConfiguration: args.workspaceConfiguration ?? buildConfiguration(),
    workspaceConfigurationPath: "callidescope.config.ts",
  });
}

describe(CallidescopeService, () => {
  beforeAll(async () => {
    const built = await buildTestingModule(CallidescopeService, {
      imports: [...ANALYSIS_MODULES, ConfigurationModule],
    });

    // The real facade, wired by its own module, so `resolveLimits` below runs
    // the tool's own resolver rather than a second copy of its rules.
    configurationService = await built.module.resolve(ConfigurationService);
    componentTemplatesService = await built.module.resolve(
      ComponentTemplatesService,
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CallidescopeService, {
      imports: [...ANALYSIS_MODULES, ConfigurationModule],
    });

    expect(instance).toBeInstanceOf(CallidescopeService);
  });

  it("logs a summary when the analysis finishes", () => {
    const projectProgram = buildFixtureProgram({
      "packages/example/src/index.ts": "export function one(): void {}",
    });
    const fixture = buildFixtureServices({ projectProgram });
    const collection = collectFixtureCallables({
      projectProgram,
      services: fixture,
    });
    const logger = createMock<LoggerService>();

    buildSubject({ fixture, logger }).analyze({
      callablesById: collection.byId,
      collection,
      configuration: buildConfiguration(),
      entryPointsByProject: new Map(),
      fileCount: collection.fileCount,
      fileCountByProject: collection.fileCountByProject,
      projectCount: 1,
      projectLimits: resolveLimits({}),
      projectNames: ["example"],
      workspaceRoot: FIXTURE_ROOT,
    });

    expect(logger.info).toHaveBeenCalledWith(
      "🔬 Finished an analysis",
      undefined,
      {
        callableCount: 1,
        edgeCount: 0,
        entryPointCount: 1,
        maximumDepthTraced: 1,
      },
    );
  });

  it("names the logged depth for the trace rather than for one project", () => {
    // A scoped run traces its dependency closure, so this number can belong to a
    // project it was never pointed at. Under a bare `maximumCallableDepth` it would read as
    // that project's limit, which would be headroom. The name is the fix.
    const projectProgram = buildFixtureProgram({
      "packages/example/src/index.ts": `
        function inner(): void {}
        export function outer(): void { inner(); }
      `,
    });
    const fixture = buildFixtureServices({ projectProgram });
    const collection = collectFixtureCallables({
      projectProgram,
      services: fixture,
    });
    const logger = createMock<LoggerService>();

    buildSubject({ fixture, logger }).analyze({
      callablesById: collection.byId,
      collection,
      configuration: buildConfiguration(),
      entryPointsByProject: new Map(),
      fileCount: collection.fileCount,
      fileCountByProject: collection.fileCountByProject,
      projectCount: 1,
      projectLimits: resolveLimits({}),
      projectNames: ["example"],
      workspaceRoot: FIXTURE_ROOT,
    });

    const fields = logger.info.mock.calls[0]?.[2];

    expect(fields).toHaveProperty("maximumDepthTraced");
    expect(fields).not.toHaveProperty("maximumDepth");
  });

  it("reports a stack deeper than the configured limit", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(): void {}
          function two(): void { three(); }
          export function one(): void { two(); }
        `,
      },
    });

    expect(result.deepStacks).toHaveLength(1);
    expect(result.deepStacks[0]?.depth).toBe(3);
  });

  it("reports nothing when every stack is within the limit", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": "export function one(): void {}",
      },
    });

    expect(result.deepStacks).toStrictEqual([]);
  });

  it("leaves a project alone when it declared a limit above the workspace's", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(): void {}
          function two(): void { three(); }
          export function one(): void { two(); }
        `,
      },
      projectLimits: resolveLimits({
        projectConfigurations: [
          {
            authored: { limits: { maximumCallableDepth: 3 } },
            configuration: buildConfiguration({
              limits: {
                ...buildConfiguration().limits,
                maximumCallableDepth: 3,
              },
            }),
            path: "packages/example/callidescope.config.ts",
            project: "example",
          },
        ],
      }),
    });

    expect(result.deepStacks).toStrictEqual([]);
  });

  it("stamps a finding with the limit the project declared for itself", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(): void {}
          function two(): void { three(); }
          export function one(): void { two(); }
        `,
      },
      projectLimits: resolveLimits({
        projectConfigurations: [
          {
            authored: { limits: { maximumCallableDepth: 1 } },
            configuration: buildConfiguration({
              limits: {
                ...buildConfiguration().limits,
                maximumCallableDepth: 1,
              },
            }),
            path: "packages/example/callidescope.config.ts",
            project: "example",
          },
        ],
      }),
    });

    expect(result.deepStacks[0]?.limit).toBe(1);
  });

  it("names every frame of a reported stack", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(): void {}
          function two(): void { three(); }
          export function one(): void { two(); }
        `,
      },
    });

    expect(
      result.deepStacks[0]?.frames.map((frame) => frame.displayName),
    ).toStrictEqual(["one", "two", "three"]);
  });

  it("marks a stack running through an unfollowable call as a lower bound", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(callback: () => void): void { callback(); }
          function two(): void { three(() => {}); }
          export function one(): void { two(); }
        `,
      },
    });

    expect(result.deepStacks[0]?.isLowerBound).toBe(true);
  });

  it("orders reported stacks deepest first", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function four(): void {}
          function three(): void { four(); }
          function two(): void { three(); }
          export function deep(): void { two(); }
          export function shallow(): void { three(); }
        `,
      },
    });

    const depths = result.deepStacks.map((finding) => finding.depth);

    expect(depths).toStrictEqual([...depths].toSorted((a, b) => b - a));
  });

  it("counts what it traced in the summary", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function helper(): void {}
          export function entry(): void { helper(); }
        `,
      },
    });

    expect(result.summary).toMatchObject({
      callableCount: 2,
      edgeCount: 1,
      fileCount: 1,
      projectCount: 1,
    });
  });

  it("counts the recursive cycles it found", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          export function ping(): void { pong(); }
          export function pong(): void { ping(); }
        `,
      },
    });

    expect(result.summary.cyclicComponentCount).toBe(1);
  });

  it("reports the deepest stack in the workspace", () => {
    const result = analyze({
      files: {
        "packages/example/src/index.ts": `
          function three(): void {}
          function two(): void { three(); }
          export function one(): void { two(); }
        `,
      },
    });

    expect(result.summary.maximumDepth).toBe(3);
  });

  // 📮 Roots a callable the configuration declared by address

  it("roots a callable the configuration declared as an entry point", () => {
    const projectProgram = buildFixtureProgram({
      "packages/example/src/modules/a/a.service.ts": `
        export class Service {
          public read(): void { this.parse(); }
          private parse(): void {}
        }
      `,
    });
    const fixture = buildFixtureServices({ projectProgram });
    const collection = collectFixtureCallables({
      projectProgram,
      services: fixture,
    });

    const { result } = buildSubject({ fixture }).analyze({
      callablesById: collection.byId,
      collection,
      configuration: buildConfiguration({
        entryPoints: {
          addresses: [
            "packages/example/src/modules/a/a.service.ts#Service.read",
          ],
          decorators: [],
          includeExportedFunctions: false,
          includeOrphans: false,
          includeTests: true,
        },
      }),
      entryPointsByProject: new Map(),
      fileCount: collection.fileCount,
      fileCountByProject: collection.fileCountByProject,
      projectCount: 1,
      projectLimits: resolveLimits({}),
      projectNames: ["example"],
      workspaceRoot: FIXTURE_ROOT,
    });

    expect(result.projects[0]?.stacks).toStrictEqual([
      expect.objectContaining({ entryPointKind: "declared" }),
    ]);
  });

  it("reports a declared address that named no callable", () => {
    const projectProgram = buildFixtureProgram({
      "packages/example/src/modules/a/a.service.ts":
        "export class Service { public read(): void {} }",
    });
    const fixture = buildFixtureServices({ projectProgram });
    const collection = collectFixtureCallables({
      projectProgram,
      services: fixture,
    });

    const { unresolvedAddresses } = buildSubject({ fixture }).analyze({
      callablesById: collection.byId,
      collection,
      configuration: buildConfiguration({
        entryPoints: {
          addresses: ["packages/example/src/modules/a/a.service.ts#Gone.away"],
          decorators: [],
          includeExportedFunctions: false,
          includeOrphans: false,
          includeTests: true,
        },
      }),
      entryPointsByProject: new Map(),
      fileCount: collection.fileCount,
      fileCountByProject: collection.fileCountByProject,
      projectCount: 1,
      projectLimits: resolveLimits({}),
      projectNames: ["example"],
      workspaceRoot: FIXTURE_ROOT,
    });

    expect(unresolvedAddresses).toStrictEqual([
      {
        address: "packages/example/src/modules/a/a.service.ts#Gone.away",
        projectName: undefined,
        resolution: { kind: "not-found" },
      },
    ]);
  });

  it("skips address roots missing from the collected callable set", () => {
    const projectProgram = buildFixtureProgram({
      "packages/example/src/index.tsx": `
        export function Root() { return <Child />; }
        function Child() { return <div />; }
      `,
    });
    const fixture = buildFixtureServices({ projectProgram });
    const collection = collectFixtureCallables({
      projectProgram,
      services: fixture,
    });
    const entryPointsService = createMock<EntriesService>();
    const emptyLimits: ProjectLimits = {
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 2,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
      path: undefined,
    };

    entryPointsService.resolve.mockReturnValue({
      addressCallableIds: [
        ...collection.byId.keys(),
        "packages/example/src/missing.ts#0",
      ],
      entryPoints: [],
      unresolvedAddresses: [],
    });

    const result = buildSubject({
      entryPointsService,
      fixture,
    }).analyze({
      callablesById: collection.byId,
      collection,
      configuration: buildConfiguration(),
      entryPointsByProject: new Map(),
      fileCount: collection.fileCount,
      fileCountByProject: collection.fileCountByProject,
      projectCount: 1,
      projectLimits: {
        byProject: new Map([
          ["example", emptyLimits],
          [
            "other",
            {
              ...emptyLimits,
              maximumComponentDepth: 1,
            },
          ],
        ]),
        workspace: emptyLimits,
      },
      projectNames: ["example"],
      workspaceRoot: FIXTURE_ROOT,
    }).result;

    expect(result.reactResults).toStrictEqual([]);
  });
});
