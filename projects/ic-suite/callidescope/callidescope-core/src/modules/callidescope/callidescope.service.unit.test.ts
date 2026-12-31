import { ConfigurationModule, ConfigurationService } from "@callidescope/input";
import { ProjectReportsService } from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RUN_MODULES } from "../../../testing/modules";
import {
  buildFixtureProgram,
  buildFixtureServices,
  FIXTURE_PROJECT,
  FIXTURE_ROOT,
} from "../../../testing/programs";
import { CallableAddressService } from "../callables/modules/callable-address/callable-address.service";
import { SignaturesService } from "../signatures/signatures.service";

import { ROOT_LEFT_OUT } from "./callidescope.constants";
import { CallidescopeService } from "./callidescope.service";
import { EntriesService } from "./modules/entries/entries.service";
import { GraphService } from "./modules/graph/graph.service";
import { CallableBreadthService } from "./modules/graph/modules/callable-breadth/callable-breadth.service";
import { CallablePathsService } from "./modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service";
import { DocumentationService } from "./modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.service";
import { CallableGraphService } from "./modules/graph/modules/callable-graph/callable-graph.service";
import { ComponentTemplatesService } from "./modules/graph/modules/component-templates/component-templates.service";
import { GraphDepthService } from "./modules/graph/modules/graph-depth/graph-depth.service";
import { ComponentChildrenService } from "./modules/graph/modules/react-graph/modules/component-children/component-children.service";
import { ComponentGraphService } from "./modules/graph/modules/react-graph/modules/component-graph/component-graph.service";
import { ComponentMeasurementService } from "./modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service";
import { ComponentTreeService } from "./modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service";
import { DomGraphService } from "./modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service";
import { DomMeasurementService } from "./modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service";
import { DomTreeService } from "./modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service";
import { ReactGraphService } from "./modules/graph/modules/react-graph/react-graph.service";
import { StronglyConnectedComponentsService } from "./modules/graph/modules/strongly-connected-components/strongly-connected-components.service";
import { ReportBuilderService } from "./modules/report-builder/report-builder.service";

import type { FixtureServices } from "../../../testing/programs";
import type { TracedProjectsService } from "../workspace/modules/traced-projects/traced-projects.service";
import type { CallidescopeMeasurement } from "./callidescope.types";
import type { CallStacksService } from "./modules/call-stacks/call-stacks.service";
import type { PackageExportsService } from "./modules/entries/modules/package-exports/package-exports.service";
import type {
  LoadedProjectConfiguration,
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/input";
import type {
  CallGraphResult,
  CallidescopeLimits,
} from "@callidescope/interface";
import type { LoggerService } from "@codebase/observability";

/** The real configuration facade, resolved once by `beforeAll` below. */
let configurationService: ConfigurationService;
let componentTemplatesService: ComponentTemplatesService;

/** The result of measuring in-memory files. */
async function analyze(
  args: Parameters<typeof measure>[0],
): Promise<CallGraphResult> {
  const { result } = await measure(args);

  return result;
}

/** Builds a resolved configuration with the defaults this suite assumes. */
function buildConfiguration(
  overrides: Partial<ResolvedCallidescopeConfiguration> = {},
): ResolvedCallidescopeConfiguration {
  return {
    defaultExclude: [],
    directories: [],
    entryPoints: {
      addresses: [],
      decorators: ["Command", "Get"],
      includeExports: true,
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
    skipsHiddenFolders: true,
    testFolders: ["testing"],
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
  isRootLeftOut?: boolean;
  logger?: LoggerService;
  projectLimits: ProjectLimitsLookup;
}): CallidescopeService {
  const declarations = createMock<ConfigurationService>({
    resolveLimits: () => args.projectLimits,
  });
  declarations.loadProjectConfigurations.mockResolvedValue([]);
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
    createMock<CallStacksService>(),
    args.fixture.callables,
    args.entryPointsService ??
      new EntriesService(
        new CallableAddressService(),
        createMock<LoggerService>(),
        createMock<PackageExportsService>({ collect: () => new Set<string>() }),
      ),
    args.fixture.external,
    args.fixture.fileFilter,
    new GraphService(
      new CallableGraphService(
        new CallableBreadthService(),
        depthService,
        stronglyConnectedComponentsService,
      ),
      componentTemplatesService,
      args.fixture.edges,
      new ReactGraphService(
        componentGraphService,
        new ComponentMeasurementService(
          componentGraphService,
          new ComponentTreeService(childrenService),
        ),
        domGraphService,
        new DomMeasurementService(
          domGraphService,
          new DomTreeService(childrenService),
        ),
      ),
    ),
    args.fixture.programService,
    declarations,
    new ProjectReportsService(),
    new ReportBuilderService(
      new CallablePathsService(
        new DocumentationService(),
        new SignaturesService(),
      ),
      new SignaturesService(),
    ),
    createMock<TracedProjectsService>({
      select: () => ({
        fileFilter: { isExcluded: () => false },
        isRootLeftOut: args.isRootLeftOut ?? false,
        startingProjects: [FIXTURE_PROJECT],
        workspaceProjects: [FIXTURE_PROJECT],
      }),
    }),
    args.logger ?? createMock<LoggerService>(),
  );
}

/** Measures in-memory files end to end, short of reading the disk. */
async function measure(args: {
  configuration?: ResolvedCallidescopeConfiguration;
  entryPointsService?: EntriesService;
  files: Record<string, string>;
  isRootLeftOut?: boolean;
  logger?: LoggerService;
  projectLimits?: ProjectLimitsLookup;
}): Promise<CallidescopeMeasurement> {
  const projectProgram = buildFixtureProgram(args.files);
  const fixture = buildFixtureServices({ projectProgram });
  const configuration = args.configuration ?? buildConfiguration();
  const fileFilter = { isExcluded: (): boolean => false };
  vi.spyOn(fixture.fileFilter, "buildProjectFileFilter").mockReturnValue(
    fileFilter,
  );
  vi.spyOn(fixture.programService, "buildPrograms").mockReturnValue({
    ownerByFilePath: new Map(
      [...projectProgram.ownedFilePaths].map((filePath) => [
        filePath,
        projectProgram,
      ]),
    ),
    programs: [projectProgram],
  });

  return buildSubject({
    ...args,
    fixture,
    projectLimits:
      args.projectLimits ??
      resolveLimits({ workspaceConfiguration: configuration }),
  }).measure({
    configuration,
    configurationPath: "callidescope.config.ts",
    directories: [],
    workspaceRoot: FIXTURE_ROOT,
  });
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
      imports: [...RUN_MODULES, ConfigurationModule],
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
      imports: [...RUN_MODULES, ConfigurationModule],
    });

    expect(instance).toBeInstanceOf(CallidescopeService);
  });

  it.each([true, false])(
    "says in one line that a root was left out: %s",
    async (isRootLeftOut) => {
      const logger = createMock<LoggerService>();
      await measure({
        files: { "src/index.ts": "export function entry(): void {}\n" },
        isRootLeftOut,
        logger,
      });

      expect(logger.info.mock.calls.map(([message]) => message)).toStrictEqual(
        isRootLeftOut ? [ROOT_LEFT_OUT] : [],
      );
    },
  );

  it("reports a stack deeper than the configured limit", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("reports nothing when every stack is within the limit", async () => {
    expect.hasAssertions();

    const result = await analyze({
      files: {
        "packages/example/src/index.ts": "export function one(): void {}",
      },
    });

    expect(result.deepStacks).toStrictEqual([]);
  });

  it("leaves a project alone when it declared a limit above the workspace's", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("stamps a finding with the limit the project declared for itself", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("names every frame of a reported stack", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("marks a stack running through an unfollowable call as a lower bound", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("orders reported stacks deepest first", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("counts what it traced in the summary", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("counts the recursive cycles it found", async () => {
    expect.hasAssertions();

    const result = await analyze({
      files: {
        "packages/example/src/index.ts": `
          export function ping(): void { pong(); }
          export function pong(): void { ping(); }
        `,
      },
    });

    expect(result.summary.cyclicComponentCount).toBe(1);
  });

  it("reports the deepest stack in the workspace", async () => {
    expect.hasAssertions();

    const result = await analyze({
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

  it("roots a callable the configuration declared as an entry point", async () => {
    expect.hasAssertions();

    const result = await analyze({
      configuration: buildConfiguration({
        entryPoints: {
          addresses: [
            "packages/example/src/modules/a/a.service.ts#Service.read",
          ],
          decorators: [],
          includeExports: false,
          includeOrphans: false,
          includeTests: true,
        },
      }),
      files: {
        "packages/example/src/modules/a/a.service.ts": `
          export class Service {
            public read(): void { this.parse(); }
            private parse(): void {}
          }
        `,
      },
      projectLimits: resolveLimits({}),
    });

    expect(result.projects[0]?.stacks).toStrictEqual([
      expect.objectContaining({ entryPointKind: "declared" }),
    ]);
  });

  it("reports a declared address that named no callable", async () => {
    expect.hasAssertions();

    const { unresolvedAddresses } = await measure({
      configuration: buildConfiguration({
        entryPoints: {
          addresses: ["packages/example/src/modules/a/a.service.ts#Gone.away"],
          decorators: [],
          includeExports: false,
          includeOrphans: false,
          includeTests: true,
        },
      }),
      files: {
        "packages/example/src/modules/a/a.service.ts":
          "export class Service { public read(): void {} }",
      },
      projectLimits: resolveLimits({}),
    });

    expect(unresolvedAddresses).toStrictEqual([
      {
        address: "packages/example/src/modules/a/a.service.ts#Gone.away",
        projectName: undefined,
        resolution: { kind: "not-found" },
      },
    ]);
  });

  it("skips address roots missing from the collected callable set", async () => {
    expect.hasAssertions();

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

    entryPointsService.resolve.mockImplementation(({ callablesById }) => ({
      addressCallableIds: [
        ...callablesById.keys(),
        "packages/example/src/missing.ts#0",
      ],
      entryPoints: [],
      unresolvedAddresses: [],
    }));

    const result = await analyze({
      entryPointsService,
      files: {
        "packages/example/src/index.tsx": `
          export function Root() { return <Child />; }
          function Child() { return <div />; }
        `,
      },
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
    });

    expect(result.reactResults).toStrictEqual([]);
  });
});
