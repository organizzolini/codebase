import path from "node:path";

import { ProjectTsconfigPathRequiredError } from "@callidescope/interface";
import { beforeAll, describe, expect, it } from "vitest";

import {
  createTemporaryDirectory,
  useTemporaryDirectory,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RUN_MODULES } from "../../../testing/modules";
import { ProgramConfigurationError } from "../program/program.constants";

import { CallidescopeService } from "./callidescope.service";

import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { CallGraphResult, ProjectReport } from "@callidescope/interface";

/** A workspace file beside no traced project, so none is skipped. */
const WORKSPACE_CONFIGURATION_PATH = "/workspace/callidescope.config.ts";

/** Depth `ApplicationCommand` measures after its library call resolves. */
const SCOPED_COMMAND_DEPTH = 3;

/** The configuration file name a project declares itself through. */
const PROJECT_CONFIGURATION = "callidescope.config.js";

/** Where the configured fixture's own configuration file sits. */
const LIBRARY_CONFIGURATION_PATH = path.join(
  "packages",
  "library",
  PROJECT_CONFIGURATION,
);

/** A manifest handing out a project's barrel. */
const EXPORTING_MANIFEST = JSON.stringify({ exports: "./src/index.ts" });

/** A library whose interface only its own classes need to implement. */
const PORT_LIBRARY = {
  "package.json": EXPORTING_MANIFEST,
  "src/index.ts": `
    export interface Port { send(): void; }
    export class Console implements Port { public send(): void {} }
    export function publish(port: Port): void { port.send(); }
  `,
};

/** A project whose one file imports the port library. */
const PORT_CONSUMER = {
  "src/index.ts": `
    import { publish, Console } from "../../library/src/index";

    export function start(): void { publish(new Console()); }
  `,
};

/** Workspaces in which a neighbor once changed what a project measured. */
const BESIDE_SHAPES: [string, Record<string, Record<string, string>>][] = [
  [
    "a caller of its constructor",
    {
      application: {
        "src/index.ts": `
          import { Client } from "../../library/src/index";

          export function start(): Client { return new Client(); }
        `,
      },
      library: {
        "package.json": EXPORTING_MANIFEST,
        "src/index.ts": `
          export class Client { constructor() { connect(); } }
          function connect(): void { dial(); }
          function dial(): void {}
        `,
      },
    },
  ],
  [
    "a caller of its exported instance",
    {
      application: {
        "src/index.ts": `
          import { cache } from "../../library/src/index";

          export function start(): void { cache.read(); }
        `,
      },
      library: {
        "package.json": EXPORTING_MANIFEST,
        "src/index.ts": `
          class Cache {
            public read(): void { this.load(); }
            private load(): void {}
          }
          export const cache = new Cache();
        `,
      },
    },
  ],
  [
    "an implementer it never imports",
    {
      adapter: {
        "src/index.ts": `
          import type { Port } from "../../library/src/index";

          export class Http implements Port {
            public send(): void { this.open(); }
            private open(): void {}
          }
        `,
      },
      library: PORT_LIBRARY,
    },
  ],
  [
    "a type sharing a name with its own",
    {
      library: PORT_LIBRARY,
      other: {
        "src/index.ts": `
          export interface Port { send(): void; }
          export class Socket implements Port { public send(): void {} }
        `,
      },
    },
  ],
  [
    "programs that include its files again",
    {
      application: PORT_CONSUMER,
      consumer: PORT_CONSUMER,
      library: PORT_LIBRARY,
    },
  ],
  [
    "a caller entering its cycle elsewhere",
    {
      application: {
        "src/index.ts": `
          import { pang } from "../../library/src/index";

          export function start(): void { pang(); }
        `,
      },
      library: {
        "package.json": EXPORTING_MANIFEST,
        "src/index.ts": `
          export function begin(): void { ping(); }
          function ping(): void { pong(); }
          function pong(): void { pang(); }
          export function pang(): void { ping(); }
        `,
      },
    },
  ],
  [
    "a project nested inside it",
    {
      library: {
        "package.json": EXPORTING_MANIFEST,
        "src/index.ts": `
          import { helper } from "./nested/src/helper";

          export function run(): void { helper(); }
        `,
      },
      "library/src/nested": {
        "src/helper.ts": `
          export function helper(): void { deeper(); }
          function deeper(): void {}
        `,
      },
    },
  ],
];

/**
 * Adds a project whose tsconfig names a target TypeScript rejects, mirroring the unreadable
 * fixture in `codependix-examples`, beside the projects a run must trace.
 */
function addUnreadableProject(workspaceRoot: string): void {
  const root = path.join(workspaceRoot, "packages", "broken");

  writeFileTree(root, {
    "src/index.ts": "export function broken(): void {}\n",
    "tsconfig.json": JSON.stringify({
      compilerOptions: { target: "not-a-real-target" },
      include: ["src/**/*.ts"],
    }),
  });
  writeProjectConfiguration({ projectRoot: root });
}

/** Builds a resolved configuration for the fixture workspace. */
function buildConfiguration(): ResolvedCallidescopeConfiguration {
  return {
    defaultExclude: [],
    directories: [],
    entryPoints: {
      addresses: [],
      decorators: ["Command"],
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
      maximumCallableDepth: 2,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    },
    projectConfigurationPath: PROJECT_CONFIGURATION,
    projectTsconfigPath: "tsconfig.json",
    testFolders: ["testing"],
    write: {
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    },
  };
}

/**
 * Writes two projects. `library` is reached only through `application`'s imports, so a run
 * started elsewhere must judge it by its own configuration.
 */
function buildConfiguredWorkspace(
  libraryConfiguration: Record<string, unknown>,
): string {
  const workspaceRoot = makeWorkspaceRoot("callidescope-project");

  writeProject({
    name: "library",
    sources: {
      // `open` calls something, because a root that calls nothing makes a
      // one-frame stack and no report lists one.
      "src/repository.ts": `
        export class Repository {
          public open(): void { this.connect(); }
          private connect(): void {}
        }
      `,
    },
    workspaceRoot,
  });
  writeProjectConfiguration({
    overrides: libraryConfiguration,
    projectRoot: path.join(workspaceRoot, "packages", "library"),
  });
  writeProject({
    name: "application",
    sources: {
      "src/application.main.ts": `
        import { Repository } from "../../library/src/repository";

        export function bootstrap(repository: Repository): void {
          repository.open();
        }
      `,
    },
    workspaceRoot,
  });

  return workspaceRoot;
}

/**
 * Writes a chain of dependencies (consumer, application, library) plus an untouched project.
 * A scoped run must follow dependencies down, never up or sideways.
 */
function buildLayeredWorkspace(workspaceRoot: string): string {
  writeProject({
    name: "library",
    sources: {
      "src/index.ts": `
        export class Repository {
          public find(): void { this.open(); }
          public open(): void {}
        }
      `,
    },
    workspaceRoot,
  });
  writeProject({
    name: "settings",
    sources: {
      "src/index.ts": "export const SETTINGS = { label: 'fixture' };\n",
    },
    workspaceRoot,
  });
  writeProject({
    name: "application",
    sources: {
      "src/application.main.ts": `
        import { Repository } from "../../library/src/index";
        import { SETTINGS } from "../../settings/src/index";

        function Command(): ClassDecorator { return () => undefined; }

        @Command()
        export class ApplicationCommand {
          constructor(private readonly repository: Repository) {}
          public label(): string { return SETTINGS.label; }
          public run(): void { this.repository.find(); }
        }
      `,
    },
    workspaceRoot,
  });
  writeProject({
    name: "consumer",
    sources: {
      "src/index.ts": `
        import { ApplicationCommand } from "../../application/src/application.main";

        export function bootstrap(command: ApplicationCommand): void {
          command.run();
        }
      `,
    },
    workspaceRoot,
  });
  writeProject({
    name: "unrelated",
    sources: { "src/index.ts": "export function unrelated(): void {}\n" },
    workspaceRoot,
  });

  return workspaceRoot;
}

/**
 * Writes a workspace to disk holding a command that reaches a repository
 * through an injected service — the shape this tool exists to follow.
 */
function buildWorkspace(
  workspaceRoot = makeWorkspaceRoot("callidescope-measure"),
): string {
  const root = path.join(workspaceRoot, "packages", "example");

  writeFileTree(root, {
    "src/modules/example/example.command.ts": `
      import { ExampleService } from "./example.service";

      function Command(): ClassDecorator { return () => undefined; }

      @Command()
      export class ExampleCommand {
        constructor(private readonly service: ExampleService) {}
        public run(): void { this.service.load(); }
      }
    `,
    "src/modules/example/example.service.ts": `
      export class Repository {
        public find(): void { this.open(); }
        public open(): void {}
      }

      export class ExampleService {
        constructor(private readonly repository: Repository) {}
        public load(): void { this.repository.find(); }
      }
    `,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        experimentalDecorators: true,
        noLib: true,
        target: "es2022",
      },
      include: ["src/**/*.ts"],
    }),
  });
  writeProjectConfiguration({ projectRoot: root });

  return workspaceRoot;
}

/**
 * Temporary directory every fixture roots its workspace at, resolved because macOS temp
 * directories are symlinks that break path-based ownership.
 */
function makeWorkspaceRoot(prefix: string): string {
  return createTemporaryDirectory(prefix);
}

/** Reads the depth of the stack one project rooted at a named callable. */
function readStackDepth(args: {
  entryPointName: string;
  projectName: string;
  result: CallGraphResult;
}): number | undefined {
  return args.result.projects
    .find((report) => report.projectName === args.projectName)
    ?.stacks.find(
      (stack) => stack.frames[0]?.displayName === args.entryPointName,
    )?.depth;
}

/** Writes one project with the fixture compiler options, and no `package.json` of its own. */
function writeProject(args: {
  name: string;
  sources: Record<string, string>;
  workspaceRoot: string;
}): void {
  const root = path.join(args.workspaceRoot, "packages", args.name);

  writeFileTree(root, {
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        experimentalDecorators: true,
        noLib: true,
        target: "es2022",
      },
      include: ["src/**/*.ts"],
    }),
    ...args.sources,
  });
  writeProjectConfiguration({ projectRoot: root });
}

/**
 * Writes one project's complete configuration file. It is JavaScript, not JSON, because JSON
 * cannot spell `undefined`, which is how a fixture says "nothing".
 */
function writeProjectConfiguration(args: {
  overrides?: Record<string, unknown> | undefined;
  projectRoot: string;
}): void {
  // The run's own rules restated, so a fixture's project file is complete
  // without also being a different set of rules from the one the run uses —
  // which is exactly what `projectDefaults` does in the real workspace.
  const run = buildConfiguration();
  const overrides: Readonly<Record<string, unknown>> = { ...args.overrides };

  writeFileTree(args.projectRoot, {
    [PROJECT_CONFIGURATION]: `export default {
      entryPoints: { ...${JSON.stringify(run.entryPoints)}, ...${JSON.stringify(overrides["entryPoints"] ?? {})} },
      exclude: ${JSON.stringify(overrides["exclude"] ?? [])},
      limits: {
        maximumCallableBreadth: undefined,
        maximumCallableDepth: ${String(run.limits.maximumCallableDepth)},
        ...${JSON.stringify(overrides["limits"] ?? {})},
      },
      write: {
        markdown: undefined,
        mermaid: undefined,
        ...${JSON.stringify(overrides["write"] ?? {})},
      },
    };\n`,
  });
}

/** Adds one test file to the traced workspace, inside the project's own tree. */
function writeTestFile(workspaceRoot: string): void {
  writeFileTree(path.join(workspaceRoot, "packages", "example"), {
    "src/modules/example/example.service.unit.test.ts":
      "export function assertLoads(): void { assertLoads(); }\n",
  });
}

describe(`${CallidescopeService.name} (integration)`, () => {
  let result: CallGraphResult;
  let frames: string[];
  let service: CallidescopeService;
  let tracedWorkspaceRoot: string;

  const getTracedRoot = useTemporaryDirectory("callidescope-walked");

  beforeAll(async () => {
    const workspaceRoot = buildWorkspace(getTracedRoot());

    tracedWorkspaceRoot = workspaceRoot;

    const built = await buildTestingModule(CallidescopeService, {
      imports: [...RUN_MODULES],
    });

    service = built.instance;

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    result = outcome.result;
    frames =
      result.deepStacks[0]?.frames.map((frame) => frame.displayName) ?? [];
  });

  it("discovers the project from its tsconfig on disk", () => {
    expect(result.summary.projectCount).toBe(1);
    expect(result.summary.fileCount).toBe(2);
  });

  it("traces a stack from the command down to the repository", () => {
    // The whole point of the tool: every hop below the command goes through a
    // constructor-injected dependency, and none of it is reachable by reading
    // one file at a time.
    expect(frames).toStrictEqual([
      "ExampleCommand.run",
      "ExampleService.load",
      "Repository.find",
      "Repository.open",
    ]);
  });

  it("roots the stack at the decorated command", () => {
    expect(result.deepStacks[0]?.entryPointKind).toBe("decorated-method");
  });

  it("measures the depth of the traced stack", () => {
    expect(result.deepStacks[0]?.depth).toBe(4);
  });

  it("reports an exact depth when it followed every call", () => {
    expect(result.deepStacks[0]?.isLowerBound).toBe(false);
  });

  it("measures a component tree only from its addressed project root", async () => {
    const workspaceRoot = makeWorkspaceRoot("callidescope-render");
    const projectRoot = path.join(workspaceRoot, "packages", "render");

    writeFileTree(projectRoot, {
      "callidescope.config.js": `export default {
        entryPoints: {
          addresses: [
            "packages/render/src/index.tsx#Root",
            "packages/render/src/index.tsx#plain",
          ],
          decorators: [],
          includeExports: false,
          includeOrphans: false,
          includeTests: false,
        },
        exclude: ["src/ignored/**"],
        exclude: [],
        limits: {
          maximumCallableBreadth: undefined,
          maximumCallableDepth: 6,
          maximumComponentDepth: 1,
        },
        write: { markdown: undefined, mermaid: undefined },
      };\n`,
      "package.json": "{}",
      "src/index.tsx": `
        export function Root() { return <Child />; }
        function Child() { return <Grandchild />; }
        function Grandchild() { return <div />; }
        export function plain(): void {}
      `,
      "tsconfig.json": JSON.stringify({
        compilerOptions: { jsx: "preserve", noLib: true, target: "es2022" },
        include: ["src/**/*.tsx"],
      }),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.reactResults).toHaveLength(2);
    expect(outcome.result.reactResults[0]).toMatchObject({
      limit: 1,
      metric: "component-depth",
    });
    expect(outcome.result.reactResults[1]).toMatchObject({
      isUnresolved: true,
      metric: "dom-depth",
    });
    expect(outcome.result.reactResults[0]?.rootId).toContain(
      "packages/render/src/index.tsx#",
    );
    expect(
      outcome.result.projects.find(
        (project) => project.projectName === path.join("packages", "render"),
      )?.reactResultCount,
    ).toBe(2);
  });

  it("finds no recursion in a workspace that has none", () => {
    expect(result.summary.cyclicComponentCount).toBe(0);
  });

  // 🔍 Locating callables

  it("collects the same callables locate would need to resolve an address", async () => {
    const located = await service.locate({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot: tracedWorkspaceRoot,
    });

    const displayNames = [...located.callablesById.values()].map(
      (callable) => callable.node.displayName,
    );

    expect(displayNames).toStrictEqual([
      "Repository.find",
      "Repository.open",
      "ExampleService.constructor",
      "ExampleService.load",
      "Command",
      "anonymous",
      "ExampleCommand.constructor",
      "ExampleCommand.run",
    ]);

    const projectRoot = path.join("packages", "example");

    expect(located.startingProjectRoots.get(projectRoot)).toBe(projectRoot);
  });

  // 🙈 A project's own exclusions

  it("leaves out the files a project's own configuration excluded", async () => {
    // The whole wiring in one run: a file sitting at a project root, read
    // only after discovery has found that root, deciding what the run's own
    // filter had no way to decide.
    const workspaceRoot = buildWorkspace();

    writeProjectConfiguration({
      overrides: { exclude: ["src/modules/example/example.command.ts"] },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.summary.fileCount).toBe(1);
  });

  it("matches a project's globs against its root rather than the workspace", async () => {
    // The same glob written the other way round. A path that would be right
    // in the run's own configuration names nothing from inside the project,
    // which is what "anchored to the project" costs and buys.
    const workspaceRoot = buildWorkspace();

    writeProjectConfiguration({
      overrides: {
        exclude: ["packages/example/src/modules/example/example.command.ts"],
      },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.summary.fileCount).toBe(2);
  });

  // 📝 A project's own written destinations

  it("carries the destinations a project declared for itself out of the trace", async () => {
    // The destinations are read from the same file, at the same moment, as the
    // exclusions and limits above: a run that published against one read and
    // measured against another would be describing two codebases.
    const workspaceRoot = buildWorkspace();

    writeProjectConfiguration({
      overrides: {
        write: {
          markdown: { heading: "## Calls", path: "docs/CALLS.md" },
          mermaid: { path: "docs/DIAGRAM.md" },
        },
      },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(
      outcome.writeByProject.get("packages/example")?.markdown,
    ).toMatchObject({
      heading: "## Calls",
      path: "docs/CALLS.md",
    });
    expect(outcome.writeByProject.get("packages/example")?.mermaid?.path).toBe(
      "docs/DIAGRAM.md",
    );
  });

  it("names a project that publishes nothing rather than leaving it out", async () => {
    // A complete configuration always names both destinations, so publishing
    // nothing is `markdown: undefined` written in the file — not an absence.
    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot: tracedWorkspaceRoot,
    });

    expect(outcome.writeByProject.get("packages/example")).toStrictEqual({
      json: undefined,
      markdown: undefined,
      mermaid: undefined,
    });
  });

  // 📏 A limit the command line overrode

  it("judges a project by the limit the command line overrode", async () => {
    // Runs the real chain, not `resolveLimits` alone: the defect was an override that reached
    // the run's configuration and stopped, so every unit passed while `--maximum-callable-depth` gated nothing.
    const workspaceRoot = buildWorkspace();

    writeProjectConfiguration({
      overrides: { limits: { maximumCallableDepth: 7 } },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      limitOverrides: { maximumCallableDepth: 3 },
      workspaceRoot,
    });

    expect(
      outcome.projectLimits.byProject.get("packages/example")
        ?.maximumCallableDepth,
    ).toBe(3);
  });

  it("keeps a project's own limit when no flag overrode it", async () => {
    // The control the case above needs: 3 has to be the flag's answer rather
    // than anything the fixture would have said on its own.
    const workspaceRoot = buildWorkspace();

    writeProjectConfiguration({
      overrides: { limits: { maximumCallableDepth: 7 } },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(
      outcome.projectLimits.byProject.get("packages/example")
        ?.maximumCallableDepth,
    ).toBe(7);
  });

  // 🧪 A project's own test files

  it("walks a project's test files when that project asked for them", async () => {
    // The fifth `entryPoints` field, and the one that is spent at collection
    // rather than when roots are chosen: a project that asks for its tests
    // gets them walked even though the run said no.
    const workspaceRoot = buildWorkspace();

    writeTestFile(workspaceRoot);
    writeProjectConfiguration({
      overrides: { entryPoints: { includeTests: true } },
      projectRoot: path.join(workspaceRoot, "packages", "example"),
    });

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.summary.fileCount).toBe(3);
  });

  it("leaves a project's test files out when the run said so", async () => {
    // The same workspace with nothing declared, which is what makes the
    // count above the project's own answer rather than the run's.
    const workspaceRoot = buildWorkspace();

    writeTestFile(workspaceRoot);

    const outcome = await service.measure({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.summary.fileCount).toBe(2);
  });

  // 🚧 A project that cannot be read

  it("refuses to trace a workspace holding a project it cannot read", async () => {
    // Fail fast, and fail whole. A partial graph would be published by the
    // caller before it weighed a single finding, so the wrong depths would be
    // committed and only then reported as a failure.
    const workspaceRoot = buildWorkspace();

    addUnreadableProject(workspaceRoot);

    await expect(
      service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot,
      }),
    ).rejects.toThrow(ProgramConfigurationError);
  });

  it("finds a project by the tsconfig path it is told, and roots it at the project directory", async () => {
    const workspaceRoot = makeWorkspaceRoot("callidescope-moved");
    const root = path.join(workspaceRoot, "packages", "moved");

    writeFileTree(root, {
      "configuration/tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["../src/**/*.ts"],
      }),
      "src/index.ts":
        "export function run(): void { step(); }\nfunction step(): void {}\n",
    });
    writeProjectConfiguration({ projectRoot: root });

    const outcome = await service.measure({
      configuration: {
        ...buildConfiguration(),
        projectTsconfigPath: "configuration/tsconfig.json",
      },
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(
      outcome.result.projects.map((report) => report.projectName),
    ).toStrictEqual(["packages/moved"]);
  });

  it("refuses a configuration that names no project tsconfig path", async () => {
    await expect(
      service.measure({
        configuration: {
          ...buildConfiguration(),
          projectTsconfigPath: undefined,
        },
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot: buildWorkspace(),
      }),
    ).rejects.toThrow(ProjectTsconfigPathRequiredError);
  });

  it("names the configuration it could not read", async () => {
    const workspaceRoot = buildWorkspace();

    addUnreadableProject(workspaceRoot);

    await expect(
      service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot,
      }),
    ).rejects.toThrow(/packages[\\/]broken[\\/]tsconfig\.json/);
  });

  it("traces the rest of a workspace whose broken project is excluded", async () => {
    // The regression this exists for: excluding the project from collected files came too late,
    // since opening its configuration is the step that fails. So `.callidescopeignore` could not
    // stop a run from dying on a fixture written to be broken.
    const workspaceRoot = buildWorkspace();

    addUnreadableProject(workspaceRoot);

    const outcome = await service.measure({
      configuration: {
        ...buildConfiguration(),
        exclude: ["packages/broken/**"],
      },
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.result.summary.projectCount).toBe(1);
    expect(
      outcome.result.deepStacks[0]?.frames.map((frame) => frame.displayName),
    ).toStrictEqual([
      "ExampleCommand.run",
      "ExampleService.load",
      "Repository.find",
      "Repository.open",
    ]);
  });

  it("never opens a tsconfig an exclusion already names", async () => {
    // What `.callidescopeignore` promises. Excluding the same project only
    // from the collected files would come too late — opening its
    // configuration is the step that fails.
    const workspaceRoot = buildWorkspace();

    addUnreadableProject(workspaceRoot);

    const outcome = await service.measure({
      configuration: {
        ...buildConfiguration(),
        exclude: ["packages/broken/**"],
      },
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot,
    });

    expect(outcome.projectNames).toStrictEqual([
      path.join("packages", "example"),
    ]);
  });

  // 🕸️ A run scoped to one project

  describe("scoped to one project", () => {
    let layeredWorkspaceRoot: string;
    let scoped: Awaited<ReturnType<CallidescopeService["measure"]>>;
    let unscoped: Awaited<ReturnType<CallidescopeService["measure"]>>;

    const getLayeredRoot = useTemporaryDirectory("callidescope-closure");

    beforeAll(async () => {
      layeredWorkspaceRoot = buildLayeredWorkspace(getLayeredRoot());
      scoped = await service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [path.join("packages", "application")],
        workspaceRoot: layeredWorkspaceRoot,
      });
      unscoped = await service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot: layeredWorkspaceRoot,
      });
    });

    it("reports the project it was given and the one its imports reach", () => {
      expect(scoped.projectNames).toStrictEqual([
        path.join("packages", "application"),
        path.join("packages", "library"),
        path.join("packages", "settings"),
      ]);
    });

    it("offers only the scoped project for publishing", () => {
      // Measurement reaches into a dependency; publishing does not. The roots
      // are what a README section is addressed by, so a closure project
      // missing from this map is a dependency README the run cannot rewrite.
      expect([...scoped.startingProjectRoots.keys()]).toStrictEqual([
        path.join("packages", "application"),
      ]);
    });

    it("offers every project for publishing when no directory is named", () => {
      // The whole-workspace run keeps publishing every project's section,
      // because with no directory named every project is a starting project.
      expect(
        [...unscoped.startingProjectRoots.keys()].toSorted(),
      ).toStrictEqual(unscoped.projectNames.toSorted());
    });

    it("follows a call into a dependency down to a real frame", () => {
      // Without the dependency's own program there is no declaration to
      // resolve `find` against, so the stack stopped at the package boundary
      // and the two frames below it were never measured.
      expect(
        scoped.result.deepStacks[0]?.frames.map((frame) => frame.displayName),
      ).toStrictEqual([
        "ApplicationCommand.run",
        "Repository.find",
        "Repository.open",
      ]);
    });

    it("reports an exact depth rather than a lower bound", () => {
      expect(scoped.result.deepStacks[0]?.isLowerBound).toBe(false);
    });

    it("leaves a project that imports the scoped one out of the report", () => {
      expect(
        scoped.result.projects.map((report) => report.projectName),
      ).not.toContain(path.join("packages", "consumer"));
    });

    it("leaves a project nothing reaches out of the report", () => {
      expect(
        scoped.result.projects.map((report) => report.projectName),
      ).not.toContain(path.join("packages", "unrelated"));
    });

    it("measures the same depth as the run that traced everything", () => {
      const arguments_ = {
        entryPointName: "ApplicationCommand.run",
        projectName: path.join("packages", "application"),
      };
      const scopedDepth = readStackDepth({
        ...arguments_,
        result: scoped.result,
      });

      // The literal first, and only then the comparison. Both lookups can
      // come back `undefined` — a renamed type, a project that stops being
      // reported — and an equality on its own would call that agreement.
      expect(scopedDepth).toBe(SCOPED_COMMAND_DEPTH);
      expect(scopedDepth).toBe(
        readStackDepth({ ...arguments_, result: unscoped.result }),
      );
    });

    it("still means every project when no directory is named", () => {
      expect(unscoped.projectNames).toStrictEqual([
        path.join("packages", "application"),
        path.join("packages", "consumer"),
        path.join("packages", "library"),
        path.join("packages", "settings"),
        path.join("packages", "unrelated"),
      ]);
    });

    it("refuses a named directory holding no tsconfig.json", async () => {
      // Reported through the same channel as a project it could not read,
      // rather than warned past — a run that quietly traced one project fewer
      // than it was told to is a gate that passed for having looked at less.
      await expect(
        service.measure({
          configuration: buildConfiguration(),
          configurationPath: WORKSPACE_CONFIGURATION_PATH,
          directories: [path.join("packages", "missing")],
          workspaceRoot: layeredWorkspaceRoot,
        }),
      ).rejects.toThrow(ProgramConfigurationError);
    });
  });

  // 🗂️ A project that configures itself

  describe("a project with a configuration of its own", () => {
    /** Reads the kind every stack in one project was rooted under. */
    function readEntryPointKinds(args: {
      outcome: Awaited<ReturnType<CallidescopeService["measure"]>>;
      projectName: string;
    }): Record<string, string> {
      const report = args.outcome.result.projects.find(
        (candidate) => candidate.projectName === args.projectName,
      );
      const kinds: Record<string, string> = {};

      for (const stack of report?.stacks ?? []) {
        const displayName = stack.frames[0]?.displayName;

        if (displayName !== undefined) {
          kinds[displayName] = stack.entryPointKind;
        }
      }

      return kinds;
    }

    it("roots the callable its own configuration declared by address", async () => {
      const workspaceRoot = buildConfiguredWorkspace({
        entryPoints: {
          addresses: ["packages/library/src/repository.ts#Repository.open"],
        },
      });

      const outcome = await service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot,
      });

      expect(
        readEntryPointKinds({
          outcome,
          projectName: path.join("packages", "library"),
        }),
      ).toStrictEqual({ "Repository.open": "declared" });
    });

    it("applies those rules to a run started from another project", async () => {
      // The criterion the per-project resolution exists for. `library` is in
      // this run only because `application`'s imports reach it, and it is
      // still judged by what it declared rather than by whoever reached it.
      const workspaceRoot = buildConfiguredWorkspace({
        entryPoints: {
          addresses: ["packages/library/src/repository.ts#Repository.open"],
        },
      });

      const outcome = await service.measure({
        configuration: buildConfiguration(),
        configurationPath: WORKSPACE_CONFIGURATION_PATH,
        directories: [path.join("packages", "application")],
        workspaceRoot,
      });

      expect(
        readEntryPointKinds({
          outcome,
          projectName: path.join("packages", "library"),
        }),
      ).toStrictEqual({ "Repository.open": "declared" });
    });

    it("refuses a project setting a field only the workspace may set", async () => {
      const workspaceRoot = buildConfiguredWorkspace({
        write: { json: { path: "report.json" } },
      });

      await expect(
        service.measure({
          configuration: buildConfiguration(),
          configurationPath: WORKSPACE_CONFIGURATION_PATH,
          directories: [],
          workspaceRoot,
        }),
      ).rejects.toThrow(/only the workspace configuration may set/);
    });

    it("reads the file the run was pointed at as the workspace's alone", async () => {
      // One file, one role per run. A package whose task names its own file
      // would otherwise have it read a second time as that package's project
      // configuration, and refused for the very fields it may set as a
      // workspace configuration.
      const workspaceRoot = buildConfiguredWorkspace({
        write: { json: { path: "report.json" } },
      });

      const outcome = await service.measure({
        configuration: buildConfiguration(),
        configurationPath: LIBRARY_CONFIGURATION_PATH,
        directories: [],
        workspaceRoot,
      });

      expect(outcome.result.summary.projectCount).toBe(2);
    });
  });

  it("builds the same graph a full trace would, without any analysis", async () => {
    const located = await service.locate({
      configuration: buildConfiguration(),
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: [],
      workspaceRoot: tracedWorkspaceRoot,
    });

    const commandId = [...located.callablesById.entries()].find(
      ([, callable]) => callable.node.displayName === "ExampleCommand.run",
    )?.[0];
    const serviceId = [...located.callablesById.entries()].find(
      ([, callable]) => callable.node.displayName === "ExampleService.load",
    )?.[0];

    expect(
      commandId !== undefined && located.graph.calleeIdsByCaller.get(commandId),
    ).toStrictEqual([serviceId]);
  });

  // 📦 What is measured beside a project

  /** Each project's report from a run measuring the named ones. */
  async function readReports(
    workspaceRoot: string,
    names: readonly string[],
    overrides: Partial<ResolvedCallidescopeConfiguration> = {},
  ): Promise<Map<string, ProjectReport>> {
    // A service of its own, as a run of its own would have.
    const { instance } = await buildTestingModule(CallidescopeService, {
      imports: [...RUN_MODULES],
    });
    const outcome = await instance.measure({
      configuration: { ...buildConfiguration(), ...overrides },
      configurationPath: WORKSPACE_CONFIGURATION_PATH,
      directories: names.map((name) => path.join("packages", name)),
      workspaceRoot,
    });

    return new Map(
      outcome.result.projects.map((report) => [report.projectName, report]),
    );
  }

  it.each(BESIDE_SHAPES)(
    "measures a project the same beside %s",
    async (_shape, projects) => {
      const workspaceRoot = makeWorkspaceRoot("callidescope-beside");

      for (const [name, sources] of Object.entries(projects)) {
        writeProject({ name, sources, workspaceRoot });
      }

      const names = Object.keys(projects).filter((name) => !name.includes("/"));
      const reports: Map<string, ProjectReport>[] = [];

      // Alone first, so no earlier run can have answered for a later one.
      for (const name of names) {
        reports.push(await readReports(workspaceRoot, [name]));
      }

      const whole = await readReports(workspaceRoot, []);
      const reversed = await readReports(workspaceRoot, names.toReversed());

      for (const [index, name] of names.entries()) {
        const projectName = path.join("packages", name);
        const beside = names.filter((other) => other !== name).slice(0, 1);
        const batch = await readReports(workspaceRoot, [name, ...beside]);
        const expected = reports[index]?.get(projectName);

        expect(expected).toBeDefined();
        expect(batch.get(projectName)).toStrictEqual(expected);
        expect(whole.get(projectName)).toStrictEqual(expected);
        expect(reversed.get(projectName)).toStrictEqual(expected);
      }
    },
  );

  it("follows a call into a project with no package.json, and none into the root or an excluded one", async () => {
    const workspaceRoot = makeWorkspaceRoot("callidescope-unfollowed");
    writeFileTree(workspaceRoot, {
      "tools/tool.ts": "export function tool(): void {}\n",
      "tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["tools/**/*.ts"],
      }),
    });
    writeProjectConfiguration({ projectRoot: workspaceRoot });
    writeProject({
      name: "application",
      sources: {
        "src/index.ts": `
          import { helper } from "../../library/src/helper";
          import { shared } from "../../settings/src/shared";
          import { tool } from "../../../tools/tool";

          export function start(): void { helper(); shared(); tool(); }
        `,
      },
      workspaceRoot,
    });
    writeProject({
      name: "library",
      sources: {
        "src/helper.ts":
          "export function helper(): void { deeper(); }\nfunction deeper(): void {}\n",
      },
      workspaceRoot,
    });
    writeProject({
      name: "settings",
      sources: { "src/shared.ts": "export function shared(): void {}\n" },
      workspaceRoot,
    });

    for (const names of [["application"], []]) {
      const reports = await readReports(workspaceRoot, names, {
        exclude: ["packages/settings/**"],
      });

      expect(
        reports.get(path.join("packages", "application"))?.summary,
      ).toMatchObject({
        edgeCount: 1,
        maximumDepth: 3,
      });
    }
  });

  // 🌳 A project at the workspace root

  /** Writes a root project whose tsconfig takes in every file below it. */
  function writeRoot(): string {
    const workspaceRoot = makeWorkspaceRoot("callidescope-root");
    writeFileTree(workspaceRoot, {
      "src/index.ts":
        "export function start(): void { own(); }\nfunction own(): void {}\n",
      "tsconfig.json": JSON.stringify({
        compilerOptions: { noLib: true, target: "es2022" },
        include: ["**/*.ts"],
      }),
    });

    return workspaceRoot;
  }

  /** A project below the root, whose one callable is its own. */
  const NESTED_PROJECT = {
    name: "nested",
    sources: { "src/index.ts": "export function nested(): void {}\n" },
  };

  it("traces the one project at the root, and names it by a dot", async () => {
    const workspaceRoot = writeRoot();
    writeProjectConfiguration({ projectRoot: workspaceRoot });

    const reports = await readReports(workspaceRoot, []);

    expect([...reports.keys()]).toStrictEqual(["."]);
    expect(reports.get(".")?.summary).toMatchObject({
      callableCount: 2,
      maximumDepth: 2,
    });
  });

  it("names a root without a configuration by a dot, in refusing it", async () => {
    await expect(readReports(writeRoot(), [])).rejects.toThrow(
      /^\. is traced but has no callidescope configuration/,
    );
  });

  it("traces no root above other projects that has no configuration of its own", async () => {
    const workspaceRoot = writeRoot();
    writeProject({ ...NESTED_PROJECT, workspaceRoot });

    const reports = await readReports(workspaceRoot, []);

    expect([...reports.keys()]).toStrictEqual([
      path.join("packages", "nested"),
    ]);
  });

  it.each([
    ["traced", []],
    ["excluded by its tsconfig alone", ["packages/nested/tsconfig.json"]],
  ])(
    "traces a root with its own configuration for its own files alone, beside a project %s",
    async (_case, exclude) => {
      const workspaceRoot = writeRoot();
      writeProjectConfiguration({ projectRoot: workspaceRoot });
      writeProject({ ...NESTED_PROJECT, workspaceRoot });

      const reports = await readReports(workspaceRoot, [], { exclude });

      expect(reports.get(".")?.summary).toMatchObject({
        callableCount: 2,
        fileCount: 1,
      });
    },
  );
});
