import path from "node:path";

import {
  ConfigurationModule,
  ConfigurationService,
  DEFAULT_MAXIMUM_DEPTH,
} from "@callidescope/input";
import {
  ConfigurationFileNotFoundError,
  ProjectConfigurationMissingError,
  ProjectTsconfigPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FileFilterService } from "../../../workspace/file-filter.service";
import { TracedProjectsService } from "../../../workspace/modules/traced-projects/traced-projects.service";
import { WorkspaceService } from "../../../workspace/workspace.service";

import { LimitsService } from "./limits.service";

import type { LimitsListing, ListLimitsArguments } from "./limits.types";
import type {
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/input";
import type {
  CallidescopeConfiguration,
  CallidescopeLimits,
} from "@callidescope/interface";
import type { MockInstance } from "vitest";

/** The workspace configuration `--config` must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

/** The workspace configuration file this suite's runs are pointed at. */
const WORKSPACE_CONFIGURATION_PATH = path.join(
  process.cwd(),
  "configuration/callidescope.config.ts",
);

/** A project that declares limits of its own. */
const DECLARING_PROJECT = "packages/alpha";

/** A project whose own file overrides nothing the defaults gave it. */
const QUIET_PROJECT = "packages/beta";

/** The configuration file `packages/alpha` declares its limits in. */
const DECLARING_PROJECT_CONFIGURATION_PATH = path.join(
  process.cwd(),
  DECLARING_PROJECT,
  "callidescope.config.ts",
);

/** The configuration file `packages/beta` spreads the defaults into. */
const QUIET_PROJECT_CONFIGURATION_PATH = path.join(
  process.cwd(),
  QUIET_PROJECT,
  "callidescope.config.ts",
);

/** The files that exist on this suite's imagined disk. */
const EXISTING_CONFIGURATION_PATHS = new Set([
  DECLARING_PROJECT_CONFIGURATION_PATH,
  QUIET_PROJECT_CONFIGURATION_PATH,
]);

/** A resolved configuration with every field a run reads filled in. */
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
      maximumCallableDepth: DEFAULT_MAXIMUM_DEPTH,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    projectConfigurationPath: "callidescope.config.ts",
    projectTsconfigPath: "tsconfig.json",
    testFolders: ["testing"],
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
    ...overrides,
  };
}

/**
 * One loaded configuration file. Resolved limits are derived from the authored ones, so a fixture cannot disagree with resolution.
 */
function buildLoadedFile(args: {
  authored: CallidescopeConfiguration;
  configurationService: ConfigurationService;
  path: string;
}): {
  authored: CallidescopeConfiguration;
  configuration: ResolvedCallidescopeConfiguration;
  path: string;
} {
  const authoredLimits: CallidescopeLimits = {
    maximumCallableBreadth: undefined,
    ...args.authored.limits,
  };

  return {
    authored: {
      // Every field a project must set, so a fixture staging one project's
      // limits is not also staging a file the loader refuses as incomplete.
      entryPoints: {
        addresses: [],
        decorators: [],
        includeExports: true,
        includeOrphans: true,
        includeTests: false,
      },
      exclude: [],
      write: { markdown: undefined, mermaid: undefined },
      ...args.authored,
      limits: authoredLimits,
    },
    configuration: args.configurationService.resolveConfiguration({
      ...args.authored,
      limits: authoredLimits,
      projectConfigurationPath: "callidescope.config.ts",
      projectTsconfigPath: "tsconfig.json",
    }),
    path: args.path,
  };
}

describe(LimitsService, () => {
  let configurationService: ConfigurationService;
  let configurationFileExists: MockInstance<
    ConfigurationService["configurationFileExists"]
  >;
  let loadConfigurationFile: MockInstance<
    (
      args: LoadConfigurationArguments,
    ) => Promise<LoadedCallidescopeConfiguration>
  >;
  let service: LimitsService;
  let fileFilterService: ReturnType<typeof createMock<FileFilterService>>;
  let workspaceService: ReturnType<typeof createMock<WorkspaceService>>;

  /** The listing a run found; fails the test when the run was refused instead. */
  const listLimits = async (
    args: ListLimitsArguments,
  ): Promise<LimitsListing> => {
    const result = await service.list(args);

    if (result.failed) {
      throw new Error(`Refused: ${result.rejection.reasons.join(" ")}`);
    }

    return result.listing;
  };

  /** Declares which projects the walk finds, in the order it finds them. */
  function discover(projects: readonly string[]): void {
    workspaceService.discoverProjects.mockReturnValue(
      projects.map((project) => ({
        configurationPath: path.join(process.cwd(), project, "tsconfig.json"),
        isExcluded: false,
        name: project,
        root: project,
      })),
    );
  }

  // The real limit resolver, mocked only where it reaches the filesystem: a
  // listing that resolved inheritance its own way could disagree with the gate
  // about the same number, so the suite asserts the one resolver's answer.
  beforeAll(async () => {
    fileFilterService = createMock<FileFilterService>();
    workspaceService = createMock<WorkspaceService>();

    const built = await buildTestingModule(LimitsService, {
      imports: [ConfigurationModule],
      providers: [
        { provide: FileFilterService, useValue: fileFilterService },
        TracedProjectsService,
        { provide: WorkspaceService, useValue: workspaceService },
      ],
    });

    service = built.instance;
    // The real facade, with only its two file reads stubbed. The project
    // loader behind it reads through the facade it was handed, so stubbing
    // this one object is stubbing the whole layer's view of the disk — and
    // the resolver that decides the numbers stays the tool's own.
    configurationService = await built.module.resolve(ConfigurationService);
    configurationFileExists = vi.spyOn(
      configurationService,
      "configurationFileExists",
    );
    loadConfigurationFile = vi.spyOn(
      configurationService,
      "loadConfigurationFile",
    );
  });

  // The service holds no state, so one instance serves the suite; what each
  // test needs fresh is what the filesystem answers with.
  beforeEach(() => {
    configurationFileExists.mockReset();
    loadConfigurationFile.mockReset();
    fileFilterService.buildFileFilter.mockReset();
    workspaceService.discoverProjects.mockReset();

    fileFilterService.buildFileFilter.mockReturnValue({
      isExcluded: () => false,
    });
    discover([DECLARING_PROJECT, QUIET_PROJECT]);

    configurationFileExists.mockImplementation((filePath: string) =>
      EXISTING_CONFIGURATION_PATHS.has(filePath),
    );
    declareProjectLimits({ maximumCallableDepth: 17 });
  });

  /**
   * Answers each traced project's file, and the workspace's, keyed by the path asked for.
   */
  function declareProjectLimits(limits: CallidescopeLimits): void {
    const byPath = new Map([
      [DECLARING_PROJECT_CONFIGURATION_PATH, { limits }],
      [
        QUIET_PROJECT_CONFIGURATION_PATH,
        { limits: { maximumCallableDepth: 17 } },
      ],
    ]);

    loadConfigurationFile.mockImplementation(
      // oxlint-disable-next-line @typescript-eslint/require-await
      async (args: { configurationPath: string }) => {
        const requested = args.configurationPath;
        const configuration = byPath.get(requested);

        return configuration === undefined
          ? buildLoadedFile({
              authored: { limits: { maximumCallableDepth: 17 } },
              configurationService,
              path: WORKSPACE_CONFIGURATION_PATH,
            })
          : buildLoadedFile({
              authored: {
                limits: configuration.limits,
              },
              configurationService,
              path: requested,
            });
      },
    );
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LimitsService, {
      imports: [ConfigurationModule],
      mocks: [TracedProjectsService],
    });

    expect(instance).toBeInstanceOf(LimitsService);
  });

  it("names the workspace's own numbers, in the file they are written in", async () => {
    discover([]);

    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(
      rows.filter((row) =>
        ["maximumCallableBreadth", "maximumCallableDepth"].includes(row.limit),
      ),
    ).toStrictEqual([
      {
        limit: "maximumCallableDepth",
        path: "configuration/callidescope.config.ts",
        project: undefined,
        value: 17,
      },
      {
        limit: "maximumCallableBreadth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
    ]);
  });

  // The one case where a path alone would lie: resolution defaults
  // `maximumCallableDepth` for every run, so a path stamped unconditionally would name
  // a file for a number that file never wrote.
  it("claims no file for a limit the workspace file never wrote itself", async () => {
    discover([]);
    loadConfigurationFile.mockResolvedValue(
      buildLoadedFile({
        authored: {
          excludeFrom: ["configuration/ic-suite/.callidescopeignore"],
        },
        configurationService,
        path: WORKSPACE_CONFIGURATION_PATH,
      }),
    );

    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(
      rows.filter((row) =>
        ["maximumCallableBreadth", "maximumCallableDepth"].includes(row.limit),
      ),
    ).toStrictEqual([
      {
        limit: "maximumCallableDepth",
        path: undefined,
        project: undefined,
        value: DEFAULT_MAXIMUM_DEPTH,
      },
      {
        limit: "maximumCallableBreadth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
    ]);
  });

  it("names the quiet project's own file, the defaults having been spread into it", async () => {
    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(
      rows.filter(
        (row) =>
          row.project === QUIET_PROJECT &&
          ["maximumCallableBreadth", "maximumCallableDepth"].includes(
            row.limit,
          ),
      ),
    ).toStrictEqual([
      {
        limit: "maximumCallableDepth",
        path: "packages/beta/callidescope.config.ts",
        project: QUIET_PROJECT,
        value: 17,
      },
      {
        limit: "maximumCallableBreadth",
        path: undefined,
        project: QUIET_PROJECT,
        value: undefined,
      },
    ]);
  });

  it("refuses a listing over a project that has no configuration file", async () => {
    // The listing is at its least trustworthy exactly when a project's
    // configuration is missing, so it ends the run rather than printing a
    // number that project never wrote.
    configurationFileExists.mockReturnValue(false);

    await expect(
      service.list({
        config: CONFIGURATION_PATH,
        workspaceRoot: process.cwd(),
      }),
    ).rejects.toThrow(ProjectConfigurationMissingError);
  });

  it.each([
    new ConfigurationFileNotFoundError("missing.config.ts"),
    new UnknownConfigurationFileTypeError("callidescope.config.txt"),
  ])(
    "returns a configuration rejection for %s instead of throwing",
    async (error) => {
      loadConfigurationFile.mockRejectedValue(error);

      await expect(
        service.list({
          config: CONFIGURATION_PATH,
          workspaceRoot: process.cwd(),
        }),
      ).resolves.toStrictEqual({
        failed: true,
        rejection: { kind: "configuration", reasons: [error.message] },
      });
    },
  );

  it("lets a tool fault through rather than returning it as a rejection", async () => {
    loadConfigurationFile.mockRejectedValue(new TypeError("boom"));

    await expect(
      service.list({
        config: CONFIGURATION_PATH,
        workspaceRoot: process.cwd(),
      }),
    ).rejects.toThrow("boom");
  });

  it("names a project that declared both limits as declaring them, in its own file", async () => {
    declareProjectLimits({
      maximumCallableBreadth: 6,
      maximumCallableDepth: 10,
    });

    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(
      rows.filter(
        (row) =>
          row.project === DECLARING_PROJECT &&
          ["maximumCallableBreadth", "maximumCallableDepth"].includes(
            row.limit,
          ),
      ),
    ).toStrictEqual([
      {
        limit: "maximumCallableDepth",
        path: "packages/alpha/callidescope.config.ts",
        project: DECLARING_PROJECT,
        value: 10,
      },
      {
        limit: "maximumCallableBreadth",
        path: "packages/alpha/callidescope.config.ts",
        project: DECLARING_PROJECT,
        value: 6,
      },
    ]);
  });

  it("lists the four resolved React limits and says none for a project that set none", async () => {
    declareProjectLimits({
      maximumCallableDepth: 17,
      maximumComponentDepth: 3,
    });

    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(
      rows.filter((row) =>
        [
          "maximumComponentBreadth",
          "maximumComponentDepth",
          "maximumDomBreadth",
          "maximumDomDepth",
        ].includes(row.limit),
      ),
    ).toStrictEqual([
      {
        limit: "maximumComponentBreadth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
      {
        limit: "maximumComponentDepth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
      {
        limit: "maximumDomBreadth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
      {
        limit: "maximumDomDepth",
        path: undefined,
        project: undefined,
        value: undefined,
      },
      {
        limit: "maximumComponentBreadth",
        path: undefined,
        project: DECLARING_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumComponentDepth",
        path: `${DECLARING_PROJECT}/callidescope.config.ts`,
        project: DECLARING_PROJECT,
        value: 3,
      },
      {
        limit: "maximumDomBreadth",
        path: undefined,
        project: DECLARING_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumDomDepth",
        path: undefined,
        project: DECLARING_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumComponentBreadth",
        path: undefined,
        project: QUIET_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumComponentDepth",
        path: undefined,
        project: QUIET_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumDomBreadth",
        path: undefined,
        project: QUIET_PROJECT,
        value: undefined,
      },
      {
        limit: "maximumDomDepth",
        path: undefined,
        project: QUIET_PROJECT,
        value: undefined,
      },
    ]);
  });

  it("lists the workspace default ahead of every project it walked", async () => {
    const { rows } = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(rows.slice(0, 6).map((row) => row.limit)).toStrictEqual([
      "maximumCallableDepth",
      "maximumCallableBreadth",
      "maximumComponentBreadth",
      "maximumComponentDepth",
      "maximumDomBreadth",
      "maximumDomDepth",
    ]);
    expect(rows.map((row) => row.project)).toStrictEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      DECLARING_PROJECT,
      DECLARING_PROJECT,
      DECLARING_PROJECT,
      DECLARING_PROJECT,
      DECLARING_PROJECT,
      DECLARING_PROJECT,
      QUIET_PROJECT,
      QUIET_PROJECT,
      QUIET_PROJECT,
      QUIET_PROJECT,
      QUIET_PROJECT,
      QUIET_PROJECT,
    ]);
  });

  it("discovers projects by the tsconfig path the configuration names", async () => {
    discover([]);
    loadConfigurationFile.mockReset();
    loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: buildConfiguration({
        projectTsconfigPath: "configuration/tsconfig.json",
      }),
      path: WORKSPACE_CONFIGURATION_PATH,
    });

    await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(workspaceService.discoverProjects).toHaveBeenCalledWith(
      expect.objectContaining({
        projectTsconfigPath: "configuration/tsconfig.json",
      }),
    );
  });

  it("refuses a configuration that names no project tsconfig path", async () => {
    discover([]);
    loadConfigurationFile.mockReset();
    loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: buildConfiguration({ projectTsconfigPath: undefined }),
      path: WORKSPACE_CONFIGURATION_PATH,
    });

    await expect(
      service.list({
        config: CONFIGURATION_PATH,
        workspaceRoot: process.cwd(),
      }),
    ).rejects.toThrow(ProjectTsconfigPathRequiredError);
  });

  it("reads the configuration file the command line named", async () => {
    discover([]);

    await listLimits({
      config: "configuration/callidescope.config.ts",
      workspaceRoot: process.cwd(),
    });

    expect(loadConfigurationFile).toHaveBeenCalledWith({
      configurationPath: "configuration/callidescope.config.ts",
    });
  });

  it("walks with the exclusions the configuration declares", async () => {
    discover([]);
    loadConfigurationFile.mockReset();
    loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: buildConfiguration({
        exclude: ["packages/ignored/**"],
        excludeFrom: ["configuration/ic-suite/.callidescopeignore"],
      }),
      path: WORKSPACE_CONFIGURATION_PATH,
    });

    await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(fileFilterService.buildFileFilter).toHaveBeenCalledWith({
      exclude: ["packages/ignored/**"],
      excludeFrom: ["configuration/ic-suite/.callidescopeignore"],
      workspaceRoot: process.cwd(),
    });
  });

  it("counts the projects it walked and the ones that declared anything", async () => {
    declareProjectLimits({ maximumCallableDepth: 10 });

    const listing = await listLimits({
      config: CONFIGURATION_PATH,
      workspaceRoot: process.cwd(),
    });

    expect(listing).toMatchObject({
      declaringProjectCount: 2,
      projectCount: 2,
    });
  });
});
