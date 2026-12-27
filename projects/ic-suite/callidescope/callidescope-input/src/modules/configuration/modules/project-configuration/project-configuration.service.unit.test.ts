import { mkdir } from "node:fs/promises";
import path from "node:path";

import {
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
  ProjectConfigurationIncompleteError,
  ProjectConfigurationMissingError,
  ProjectConfigurationPathMissingError,
} from "@callidescope/interface";
import { beforeAll, describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_MAXIMUM_DEPTH,
} from "../../configuration.constants";
import { ConfigurationFileService } from "../configuration-file/configuration-file.service";

import { ProjectConfigurationService } from "./project-configuration.service";

import type {
  CallidescopeLimitOverrides,
  ProjectLimitsLookup,
} from "../../configuration.types";
import type { CallidescopeProjectConfiguration } from "@callidescope/interface";

/** Workspace file no project sits beside, for named runs. */
const WORKSPACE_CONFIGURATION_PATH = "/workspace/callidescope.config.ts";

/** The path, relative to a project root, the workspace names and `writeWorkspace` stages every configuration under. */
const CONFIGURATION_FILE_NAME = "callidescope.config.js";

/**
 * Builds a complete project configuration, so a field that becomes required is added in one place.
 */
function completeConfiguration(
  overrides: Partial<CallidescopeProjectConfiguration> = {},
): CallidescopeProjectConfiguration {
  return {
    entryPoints: {
      addresses: [],
      decorators: [],
      includeExports: true,
      includeOrphans: true,
      includeTests: false,
    },
    exclude: [],
    limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 6 },
    write: { markdown: undefined, mermaid: undefined },
    ...overrides,
  };
}

/**
 * Resolves a written-out workspace's limits through the whole path a run
 * takes: load the workspace file, load whatever the projects declared, resolve.
 */
async function resolveWrittenLimits(args: {
  configurationService: ConfigurationFileService;
  limitOverrides?: CallidescopeLimitOverrides | undefined;
  projects: readonly string[];
  service: ProjectConfigurationService;
  workspaceRoot: string;
}): Promise<ProjectLimitsLookup> {
  const workspaceConfigurationPath = path.join(
    args.workspaceRoot,
    CONFIGURATION_FILE_NAME,
  );
  const workspace = await args.configurationService.loadConfigurationFile({
    configurationPath: workspaceConfigurationPath,
  });
  const projectConfigurations = await args.service.loadProjectConfigurations(
    {
      projectConfigurationPath: CONFIGURATION_FILE_NAME,
      projects: args.projects,
      workspaceConfigurationPath,
      workspaceRoot: args.workspaceRoot,
    },
    args.configurationService,
  );

  return args.service.resolveLimits({
    limitOverrides: args.limitOverrides,
    projectConfigurations,
    projects: args.projects,
    workspaceAuthoredLimits: workspace.authored.limits,
    workspaceConfiguration: workspace.configuration,
    workspaceConfigurationPath,
  });
}

/**
 * Writes a value as a JavaScript literal, keeping `undefined` members, which JSON would drop.
 */
function serialize(value: unknown): string {
  if (Array.isArray(value)) {
    const entries: readonly unknown[] = value;

    return `[${entries.map((entry) => serialize(entry)).join(", ")}]`;
  }

  if (typeof value === "object" && value !== null) {
    const members: Readonly<Record<string, unknown>> = { ...value };

    return `{ ${Object.entries(members)
      .map(([key, member]) => `${JSON.stringify(key)}: ${serialize(member)}`)
      .join(", ")} }`;
  }

  return value === undefined ? "undefined" : JSON.stringify(value);
}

/**
 * Copies an object without one key. Rebuilt from entries, since a dynamic `delete` is a lint error.
 */
function withoutKey(
  value: object,
  key: string,
): Readonly<Record<string, unknown>> {
  return Object.fromEntries(
    Object.entries(value).filter(([name]) => name !== key),
  );
}

/**
 * Writes a fresh workspace holding one configuration file per named project. Objects are written
 * as JavaScript, since `undefined` must survive.
 */
function writeWorkspace(projects: Record<string, object | string>): string {
  return createFileTree(
    Object.fromEntries(
      Object.entries(projects).map(([project, contents]) => [
        path.join(project, CONFIGURATION_FILE_NAME),
        typeof contents === "string"
          ? contents
          : `export default ${serialize(contents)};\n`,
      ]),
    ),
    { label: "callidescope-workspace" },
  );
}

describe(ProjectConfigurationService, () => {
  let configurationService: ConfigurationFileService;
  let service: ProjectConfigurationService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      ProjectConfigurationService,
      {
        providers: [ConfigurationFileService],
      },
    );

    configurationService = await module.resolve(ConfigurationFileService);
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectConfigurationService, {
      providers: [ConfigurationFileService],
    });

    expect(instance).toBeInstanceOf(ProjectConfigurationService);
  });

  // 🗂️ Discovery

  it("resolves the configuration sitting at a project root", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 3 },
      }),
    });

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/gated"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded).toHaveLength(1);
    expect(loaded[0]?.project).toBe("packages/gated");
    expect(loaded[0]?.path).toBe(
      path.join(workspaceRoot, "packages", "gated", CONFIGURATION_FILE_NAME),
    );
    expect(loaded[0]?.configuration.limits.maximumCallableDepth).toBe(3);
  });

  it("never walks upward out of a project root", async () => {
    const workspaceRoot = writeWorkspace({
      ".": completeConfiguration(),
    });
    await mkdir(path.join(workspaceRoot, "packages", "plain"), {
      recursive: true,
    });

    // A project holding no file of its own is refused rather than handed the
    // one above it: walking up would give every project a copy of the
    // workspace's, which is the resolution this arrangement exists to end.
    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/plain"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(ProjectConfigurationMissingError);
  });

  it("reads each project's file at the path the workspace names, and nowhere else", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration(),
    });
    await mkdir(
      path.join(workspaceRoot, "packages", "moved", "configuration"),
      {
        recursive: true,
      },
    );

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: path.join(
            "configuration",
            CONFIGURATION_FILE_NAME,
          ),
          projects: ["packages/gated"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(ProjectConfigurationMissingError);
  });

  it("reads a project's file from the root named first, where it has one", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/a": { old: "format" },
      "packages/b": completeConfiguration(),
    });
    const projectConfigurationRoot = writeWorkspace({
      "packages/a": completeConfiguration(),
    });

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projectConfigurationRoot,
        projects: ["packages/a", "packages/b"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded.map(({ path: found }) => found)).toStrictEqual([
      path.join(
        projectConfigurationRoot,
        "packages/a",
        CONFIGURATION_FILE_NAME,
      ),
      path.join(workspaceRoot, "packages/b", CONFIGURATION_FILE_NAME),
    ]);
  });

  it("names the file it looked for when a project has none", async () => {
    const workspaceRoot = writeWorkspace({});

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: "configuration/callidescope.config.ts",
          projects: ["packages/plain"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow("packages/plain/configuration/callidescope.config.ts");
  });

  it("refuses a workspace configuration that names no project configuration path", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration(),
    });

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: undefined,
          projects: ["packages/gated"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(ProjectConfigurationPathMissingError);
  });

  // 🧬 Defaults

  it("merges nothing into a project configuration", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 3 },
      }),
    });

    const [loaded] = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/gated"],
        workspaceConfigurationPath: path.join(
          workspaceRoot,
          CONFIGURATION_FILE_NAME,
        ),
        workspaceRoot,
      },
      configurationService,
    );

    // What a project takes from the workspace it takes by spreading
    // `projectDefaults` into its own file, before the loader ever sees it.
    // Nothing here reaches across to a second file, so a field the project
    // never wrote is absent from what it authored.
    expect(loaded?.authored.limits?.maximumCallableDepth).toBe(3);
    expect(loaded?.authored.excludeFrom).toBeUndefined();
    expect(loaded?.configuration.exclude).toStrictEqual([
      "**/node_modules/**",
      ...DEFAULT_EXCLUDE_GLOBS,
    ]);
  });

  it("keeps every limit a project declared for itself", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: 9, maximumCallableDepth: 3 },
      }),
    });

    const [loaded] = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/gated"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded?.configuration.limits.maximumCallableBreadth).toBe(9);
  });

  // 🎭 One File, One Role

  it("skips the file already loaded as the run's own configuration", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/examples": {
        write: { json: { path: "report.json" } },
      },
    });

    // Round-tripped through the loader rather than rebuilt by hand: the rule is
    // an equality against the path a run really loaded, and a test constructing
    // both sides the same way cannot fail for the reason the rule can.
    const { path: workspaceConfigurationPath } =
      await configurationService.loadConfigurationFile({
        configurationPath: path.join(
          workspaceRoot,
          "packages",
          "examples",
          CONFIGURATION_FILE_NAME,
        ),
      });

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/examples"],
        workspaceConfigurationPath,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded).toStrictEqual([]);
  });

  it("skips the run's own configuration named relative to the workspace root", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/examples": {
        write: { json: { path: "report.json" } },
      },
    });

    // A command line names its configuration relative to the workspace root, so
    // the skip has to resolve it against that root — the same root every project
    // path here is resolved against, and not the process cwd.
    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/examples"],
        workspaceConfigurationPath: path.join(
          "packages",
          "examples",
          CONFIGURATION_FILE_NAME,
        ),
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded).toStrictEqual([]);
  });

  it("still resolves every other project's file alongside the skipped one", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/examples": {
        write: { json: { path: "report.json" } },
      },
      "packages/gated": completeConfiguration(),
    });

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/examples", "packages/gated"],
        workspaceConfigurationPath: path.join(
          workspaceRoot,
          "packages",
          "examples",
          CONFIGURATION_FILE_NAME,
        ),
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded.map((entry) => entry.project)).toStrictEqual([
      "packages/gated",
    ]);
  });

  // 🚨 Refusals

  it("names the project when its configuration cannot be read", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/broken": "{ not json",
    });

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/broken"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(ProjectConfigurationError);
  });

  it("names the project when its configuration threw something that is not an error", async () => {
    const workspaceRoot = createFileTree(
      {
        "packages/broken/callidescope.config.js":
          'throw "no configuration here";\n',
      },
      { label: "callidescope-workspace" },
    );

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/broken"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow("It could not be read");
  });

  it("names the project and the file when a configuration is refused", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/broken": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 0 },
      }),
    });
    const configurationPath = path.join(
      workspaceRoot,
      "packages",
      "broken",
      CONFIGURATION_FILE_NAME,
    );

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/broken"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(`packages/broken at ${configurationPath}`);
  });

  // 📋 Completeness

  it("refuses a traced project that has no configuration file", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/gated": completeConfiguration(),
    });
    await mkdir(path.join(workspaceRoot, "packages", "plain"), {
      recursive: true,
    });

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/gated", "packages/plain"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(
      "packages/plain is traced but has no callidescope configuration at",
    );
  });

  it.each(["entryPoints", "exclude", "limits", "write"])(
    "refuses a project configuration that leaves %s out",
    async (field) => {
      const partial = withoutKey(completeConfiguration(), field);

      const workspaceRoot = writeWorkspace({
        "packages/partial": partial,
      });
      const loading = service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/partial"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      );

      await expect(loading).rejects.toThrow(
        ProjectConfigurationIncompleteError,
      );
      await expect(loading).rejects.toThrow(`leaves ${field} out`);
    },
  );

  it.each([
    ["entryPoints.includeTests", "entryPoints", "includeTests"],
    ["limits.maximumCallableBreadth", "limits", "maximumCallableBreadth"],
    ["write.mermaid", "write", "mermaid"],
  ])(
    "refuses a project configuration that leaves %s out",
    async (name, field, member) => {
      const complete: Readonly<Record<string, unknown>> = {
        ...completeConfiguration(),
      };
      const value = complete[field];
      const partial = withoutKey(
        typeof value === "object" && value !== null ? value : {},
        member,
      );

      const workspaceRoot = writeWorkspace({
        "packages/partial": { ...complete, [field]: partial },
      });

      await expect(
        service.loadProjectConfigurations(
          {
            projectConfigurationPath: CONFIGURATION_FILE_NAME,
            projects: ["packages/partial"],
            workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
            workspaceRoot,
          },
          configurationService,
        ),
      ).rejects.toThrow(`leaves ${name} out`);
    },
  );

  it("refuses a field written as undefined, which says nothing about its members", async () => {
    // A field written as undefined says nothing about its members, so it is refused like a field left out.
    const workspaceRoot = writeWorkspace({
      "packages/hollow": `export default {
        entryPoints: {
          addresses: [],
          decorators: [],
          includeExports: true,
          includeOrphans: true,
          includeTests: false,
        },
        exclude: [],
        limits: undefined,
        write: { markdown: undefined, mermaid: undefined },
      };\n`,
    });
    const loading = service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/hollow"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    await expect(loading).rejects.toThrow(ProjectConfigurationIncompleteError);
    await expect(loading).rejects.toThrow("leaves limits out");
  });

  it("accepts a member written as undefined, which is a decision rather than a gap", async () => {
    // `maximumCallableBreadth: undefined` says this project gates depth and not
    // breadth, and `mermaid: undefined` says it publishes no diagram. Both are
    // written into the file rather than left out of it, which is the whole
    // distinction completeness buys.
    const workspaceRoot = createFileTree(
      {
        "packages/plain/callidescope.config.js": `export default {
        entryPoints: {
          addresses: [],
          decorators: [],
          includeExports: true,
          includeOrphans: true,
          includeTests: false,
        },
        exclude: [],
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 4 },
        write: { markdown: undefined, mermaid: undefined },
      };\n`,
      },
      { label: "callidescope-workspace" },
    );

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/plain"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded).toHaveLength(1);
    expect(
      loaded[0]?.configuration.limits.maximumCallableBreadth,
    ).toBeUndefined();
  });

  // 🗂️ Own Configuration

  it.each([
    ["a file of its own", "", "workspace.config.js", true],
    [
      "only the file the run was pointed at",
      "",
      CONFIGURATION_FILE_NAME,
      false,
    ],
    ["no file", "packages/plain", "workspace.config.js", false],
  ])("tells a project with %s", (_case, project, workspaceFile, expected) => {
    const workspaceRoot = writeWorkspace({ "": completeConfiguration() });

    expect(
      service.hasProjectConfiguration(
        {
          project,
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          workspaceConfigurationPath: workspaceFile,
          workspaceRoot,
        },
        configurationService,
      ),
    ).toBe(expected);
  });

  it("reads a project's file from the root that stands for its own", () => {
    expect(
      service.hasProjectConfiguration(
        {
          project: "packages/moved",
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projectConfigurationRoot: writeWorkspace({
            "packages/moved": completeConfiguration(),
          }),
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot: "/workspace",
        },
        configurationService,
      ),
    ).toBe(true);
  });

  it("finds no project configuration without a path to look at", () => {
    expect(
      service.hasProjectConfiguration(
        {
          project: "",
          projectConfigurationPath: undefined,
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot: "/workspace",
        },
        configurationService,
      ),
    ).toBe(false);
  });

  // 🔒 Permitted Fields

  it.each([
    ["defaultExclude", { defaultExclude: [] }],
    ["directories", { directories: ["packages/other"] }],
    ["includeHiddenFolders", { includeHiddenFolders: true }],
    ["testFolders", { testFolders: ["support"] }],
    ["write.json", { write: { json: { path: "report.json" } } }],
    ["excludeFrom", { excludeFrom: [".callidescopeignore"] }],
    ["excludeCallees", { excludeCallees: ["Logger.log"] }],
    ["projectConfigurationPath", { projectConfigurationPath: "x.config.ts" }],
    ["projectTsconfigPath", { projectTsconfigPath: "tsconfig.json" }],
  ])(
    "refuses a project configuration that sets %s",
    async (field, configuration) => {
      const workspaceRoot = writeWorkspace({
        "packages/broken": configuration,
      });
      const loading = service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/broken"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      );

      await expect(loading).rejects.toThrow(
        ProjectConfigurationFieldNotPermittedError,
      );
      // The name as the reader has to type it to fix the file, dot path and
      // all: which field was refused is the user-facing half of the refusal,
      // and the error class alone says nothing about it.
      await expect(loading).rejects.toThrow(`sets ${field},`);
    },
  );

  it("names the project, the field, and the fields a project may set", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/broken": {
        write: { json: { path: "report.json" } },
      },
    });

    await expect(
      service.loadProjectConfigurations(
        {
          projectConfigurationPath: CONFIGURATION_FILE_NAME,
          projects: ["packages/broken"],
          workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
          workspaceRoot,
        },
        configurationService,
      ),
    ).rejects.toThrow(
      "packages/broken sets write.json, which only the workspace " +
        "configuration may set. A project configuration may set entryPoints, " +
        "exclude, limits, write.markdown, and write.mermaid.",
    );
  });

  it("resolves the written destinations a project declared for itself", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/published": completeConfiguration({
        write: {
          markdown: { heading: "## 🔬 Callidescope", path: "README.md" },
          mermaid: { path: "docs/diagram.md" },
        },
      }),
    });

    const [loaded] = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/published"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded?.configuration.write.markdown).toMatchObject({
      heading: "## 🔬 Callidescope",
      path: "README.md",
    });
    expect(loaded?.configuration.write.mermaid?.path).toBe("docs/diagram.md");
  });

  it("resolves the addresses a project declared as its own entry points", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/allowed": completeConfiguration({
        entryPoints: {
          addresses: ["packages/allowed/src/index.ts#publicApi"],
          decorators: [],
          includeExports: true,
          includeOrphans: true,
          includeTests: false,
        },
      }),
    });

    const [loaded] = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/allowed"],
        workspaceConfigurationPath: WORKSPACE_CONFIGURATION_PATH,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded?.configuration.entryPoints.addresses).toStrictEqual([
      "packages/allowed/src/index.ts#publicApi",
    ]);
  });

  it("never refuses the run's own workspace configuration for the fields it legitimately sets", async () => {
    const workspaceRoot = writeWorkspace({
      "packages/examples": {
        directories: ["packages"],
        excludeFrom: [".callidescopeignore"],
        write: { json: { path: "report.json" } },
      },
    });

    const { path: workspaceConfigurationPath } =
      await configurationService.loadConfigurationFile({
        configurationPath: path.join(
          workspaceRoot,
          "packages",
          "examples",
          CONFIGURATION_FILE_NAME,
        ),
      });

    const loaded = await service.loadProjectConfigurations(
      {
        projectConfigurationPath: CONFIGURATION_FILE_NAME,
        projects: ["packages/examples"],
        workspaceConfigurationPath,
        workspaceRoot,
      },
      configurationService,
    );

    expect(loaded).toStrictEqual([]);
  });

  // 🎛️ A command-line limit override, applied where a project declared one

  it("judges a project by an overriding limit rather than by its own", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 6 } },
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: 5, maximumCallableDepth: 4 },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      limitOverrides: { maximumCallableBreadth: 9, maximumCallableDepth: 2 },
      projects: ["packages/gated"],
      service,
      workspaceRoot,
    });

    // The project's own file is still named: an override changes the number
    // for one invocation and does not change where that number was written.
    expect(limits.byProject.get("packages/gated")).toStrictEqual({
      maximumCallableBreadth: 9,
      maximumCallableDepth: 2,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
      path: path.join(
        workspaceRoot,
        "packages",
        "gated",
        CONFIGURATION_FILE_NAME,
      ),
    });
  });

  it("leaves a project that declared no breadth limit without one", async () => {
    // The precedence rule where it is actually enforced: a flag overrides what
    // a project chose and never chooses for a project that chose nothing, so
    // `--maximum-callable-breadth` cannot gate a project that opted out of breadth.
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 6 } },
      "packages/unbounded": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 4 },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      limitOverrides: { maximumCallableBreadth: 9 },
      projects: ["packages/unbounded"],
      service,
      workspaceRoot,
    });

    expect(
      limits.byProject.get("packages/unbounded")?.maximumCallableBreadth,
    ).toBeUndefined();
  });

  // 📏 Limits resolved per project

  it("names the project's own file as the source of both its limits", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 17 } },
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: 5, maximumCallableDepth: 4 },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: ["packages/gated"],
      service,
      workspaceRoot,
    });

    expect(limits.byProject.get("packages/gated")).toStrictEqual({
      maximumCallableBreadth: 5,
      maximumCallableDepth: 4,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
      path: path.join(
        workspaceRoot,
        "packages",
        "gated",
        CONFIGURATION_FILE_NAME,
      ),
    });
  });

  it("keeps a limit higher than the workspace's rather than clamping it", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 6 } },
      "packages/deep": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 12 },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: ["packages/deep"],
      service,
      workspaceRoot,
    });

    expect(limits.byProject.get("packages/deep")?.maximumCallableDepth).toBe(
      12,
    );
  });

  it("overrides a workspace React limit only for the project that declares it", async () => {
    const workspaceRoot = writeWorkspace({
      ".": {
        limits: {
          maximumComponentDepth: 6,
          maximumDomBreadth: 9,
        },
      },
      "packages/inherited": completeConfiguration(),
      "packages/override": completeConfiguration({
        limits: {
          maximumCallableBreadth: undefined,
          maximumCallableDepth: 6,
          maximumComponentDepth: 4,
        },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: ["packages/override", "packages/inherited"],
      service,
      workspaceRoot,
    });

    expect(limits.byProject.get("packages/override")).toMatchObject({
      maximumComponentBreadth: undefined,
      maximumComponentDepth: 4,
      maximumDomBreadth: 9,
      maximumDomDepth: undefined,
    });
    expect(limits.byProject.get("packages/inherited")).toMatchObject({
      maximumComponentBreadth: undefined,
      maximumComponentDepth: 6,
      maximumDomBreadth: 9,
      maximumDomDepth: undefined,
    });
  });

  it("applies React flags after project and workspace limits without creating new limits", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumComponentDepth: 6 } },
      "packages/inherited": completeConfiguration(),
      "packages/override": completeConfiguration({
        limits: {
          maximumCallableBreadth: undefined,
          maximumCallableDepth: 6,
          maximumComponentDepth: 4,
        },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      limitOverrides: { maximumComponentDepth: 2, maximumDomBreadth: 3 },
      projects: ["packages/inherited", "packages/override"],
      service,
      workspaceRoot,
    });

    expect(limits.byProject.get("packages/inherited")).toMatchObject({
      maximumComponentDepth: 2,
      maximumDomBreadth: undefined,
    });
    expect(limits.byProject.get("packages/override")).toMatchObject({
      maximumComponentDepth: 2,
      maximumDomBreadth: undefined,
    });
  });

  it("never lets a project take the workspace's breadth limit", async () => {
    // The one thing per-field fallback used to do that nothing does now: a
    // project writing `maximumCallableBreadth: undefined` gates no breadth, whatever
    // the workspace declares, because its file is the whole statement.
    const workspaceRoot = writeWorkspace({
      ".": {
        limits: { maximumCallableBreadth: 9, maximumCallableDepth: 17 },
      },
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 4 },
      }),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: ["packages/gated"],
      service,
      workspaceRoot,
    });

    expect(
      limits.byProject.get("packages/gated")?.maximumCallableBreadth,
    ).toBeUndefined();
  });

  it("hands the project holding the run's own configuration the workspace's limits", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 17 } },
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: [""],
      service,
      workspaceRoot,
    });

    expect(limits.byProject.get("")).toStrictEqual({
      maximumCallableBreadth: undefined,
      maximumCallableDepth: 17,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
      path: path.join(workspaceRoot, CONFIGURATION_FILE_NAME),
    });
  });

  // The other half of the same rule: a number resolution manufactured is still
  // the number that project is judged against, and still belongs to no file.
  // Naming one would tell a reader to go and change a line nobody wrote.
  it("names no file for a limit the workspace file never wrote", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { exclude: ["**/generated/**"] },
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: [""],
      service,
      workspaceRoot,
    });

    expect(limits.workspace).toStrictEqual({
      maximumCallableBreadth: undefined,
      maximumCallableDepth: DEFAULT_MAXIMUM_DEPTH,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
      path: undefined,
    });
  });

  it("names every project the run reached", async () => {
    const workspaceRoot = writeWorkspace({
      ".": { limits: { maximumCallableDepth: 17 } },
      "packages/gated": completeConfiguration({
        limits: { maximumCallableBreadth: undefined, maximumCallableDepth: 4 },
      }),
      "packages/plain": completeConfiguration(),
    });

    const limits = await resolveWrittenLimits({
      configurationService,
      projects: ["packages/gated", "packages/plain"],
      service,
      workspaceRoot,
    });

    expect([...limits.byProject.keys()]).toStrictEqual([
      "packages/gated",
      "packages/plain",
    ]);
    expect(limits.workspace.maximumCallableDepth).toBe(17);
  });
});
