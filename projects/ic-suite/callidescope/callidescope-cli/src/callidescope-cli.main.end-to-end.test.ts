import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";
import { runSourceCommand } from "@codebase/testing/end-to-end";

import { environmentSchema } from "./callidescope-cli.constants";

/** This package's own `callidescope-cli.main.ts`, spawned the way the `start` target does. */
const ENTRY_POINT = path.resolve(
  import.meta.dirname,
  "callidescope-cli.main.ts",
);

/** Gitignored directory inside the package, where swc-node resolves its hook from a spawned run's cwd. */
const SPAWN_PARENT = path.resolve(import.meta.dirname, "..", "tmp");

/** Per-run timeout, past Vitest's five-second default. CI builds take 5.7s. */
const SPAWNED_RUN_TIMEOUT = 30_000;

/** Compiler options for spawned runs; NestJS injection needs decorator metadata. */
const LOADER_PROJECT = path.resolve(
  import.meta.dirname,
  "..",
  "configuration",
  "tsconfig.json",
);

/**
 * One project's complete configuration file. JavaScript, not JSON, because JSON cannot
 * spell `undefined`, which the configuration uses to disable breadth and publishing.
 */
function projectConfigurationFile(
  projectRoot: string,
  maximumCallableBreadth?: number,
): Record<string, string> {
  return {
    [path.join(projectRoot, "callidescope.config.js")]: `export default {
      entryPoints: {
        addresses: [],
        decorators: [],
        includeExports: true,
        includeOrphans: true,
        includeTests: false,
      },
      exclude: [],
      limits: {
        maximumCallableBreadth: ${maximumCallableBreadth === undefined ? "undefined" : String(maximumCallableBreadth)},
        maximumCallableDepth: 6,
      },
      write: { markdown: undefined, mermaid: undefined },
    };\n`,
  };
}

/** A project with an explicitly addressed React tree and depth limit. */
function reactProjectFiles(
  name: string,
  maximumComponentDepth: number,
): Record<string, string> {
  const root = path.join("packages", name);

  return {
    [path.join(root, "callidescope.config.js")]: `export default {
      entryPoints: {
        addresses: ["packages/${name}/src/index.tsx#Root"],
        decorators: [],
        includeExports: false,
        includeOrphans: false,
        includeTests: false,
      },
      exclude: [],
      limits: {
        maximumCallableBreadth: undefined,
        maximumCallableDepth: 6,
        maximumComponentDepth: ${String(maximumComponentDepth)},
      },
      write: { markdown: undefined, mermaid: undefined },
    };\n`,
    [path.join(root, "src", "index.tsx")]: `
      export function Root() { return <Child />; }
      function Child() { return <Grandchild />; }
      function Grandchild() { return <div />; }
    `,
    [path.join(root, "tsconfig.json")]: JSON.stringify({
      compilerOptions: { jsx: "preserve", noLib: true, target: "es2022" },
      include: ["src/**/*.tsx"],
    }),
  };
}

/** A project holding one traceable source file. */
function readableProjectFiles(
  name: string,
  maximumCallableBreadth?: number,
): Record<string, string> {
  const root = path.join("packages", name);

  return {
    [path.join(root, "src", "index.ts")]:
      "export function entry(): void { helper(); other(); }\n\nfunction helper(): void {}\nfunction other(): void {}\n",
    [path.join(root, "tsconfig.json")]: JSON.stringify({
      compilerOptions: { noLib: true, target: "es2022" },
      include: ["src/**/*.ts"],
    }),
    ...projectConfigurationFile(root, maximumCallableBreadth),
  };
}

/**
 * Spawns a real process: nest-commander writes a thrown error to stderr and leaves the
 * exit code at zero, which in-process tests cannot see.
 */
async function runCallidescope(
  workspaceRoot: string,
  commandArguments: readonly string[] = [
    "measure",
    "--config",
    path.join(workspaceRoot, "callidescope.config.json"),
    "--check",
    "depth",
  ],
): Promise<{
  output: string;
  status: number;
}> {
  const result = await runSourceCommand({
    args: commandArguments,
    directory: workspaceRoot,
    entry: ENTRY_POINT,
    timeout: SPAWNED_RUN_TIMEOUT,
    tsconfig: LOADER_PROJECT,
  });

  return {
    output: `${result.stdout}${result.stderr}`,
    status: result.exitCode,
  };
}

/**
 * A project whose tsconfig names a target TypeScript rejects, mirroring the
 * unreadable example in `codependix-examples`, which must stay unreadable.
 */
function unreadableProjectFiles(name: string): Record<string, string> {
  const root = path.join("packages", name);

  return {
    [path.join(root, "src", "index.ts")]: "export function broken(): void {}\n",
    [path.join(root, "tsconfig.json")]: JSON.stringify({
      compilerOptions: { target: "not-a-real-target" },
      include: ["src/**/*.ts"],
    }),
    ...projectConfigurationFile(root),
  };
}

/**
 * Workspace with the default config plus the given projects, rooted inside the package, so swc-node
 * resolves from the spawned cwd. Assert exit codes, not paths.
 */
function writeWorkspace(
  projects: Record<string, string>[] = [],
  maximumCallableBreadth?: number,
): string {
  return createFileTree(
    {
      "callidescope.config.json": JSON.stringify({
        limits: {
          maximumCallableDepth: 6,
          ...(maximumCallableBreadth === undefined
            ? {}
            : { maximumCallableBreadth }),
        },
        projectConfigurationPath: "callidescope.config.js",
        projectTsconfigPath: "tsconfig.json",
      }),
      ...Object.fromEntries(projects.flatMap((files) => Object.entries(files))),
    },
    { label: "callidescope-exit", parent: SPAWN_PARENT },
  );
}

describe("main end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("allows an empty schema by default", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({});
    });
  });

  describe(
    "the exit code of a run that could not trace",
    () => {
      it("passes a workspace it traced without finding anything", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([
          readableProjectFiles("readable"),
        ]);

        const { status } = await runCallidescope(workspaceRoot);

        expect(status).toBe(0);
      });

      it("uses --maximum-callable-depth to override the project's configured limit", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([
          readableProjectFiles("readable"),
        ]);
        const { output, status } = await runCallidescope(workspaceRoot, [
          "measure",
          "--config",
          path.join(workspaceRoot, "callidescope.config.json"),
          "--check",
          "depth",
          "--maximum-callable-depth",
          "1",
        ]);

        expect(status).toBe(1);
        expect(output).toContain("| `packages/readable` | 2 | 1 | -1 | 2 |");
      });

      it("uses --maximum-callable-breadth to override the project's configured limit", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace(
          [readableProjectFiles("readable", 6)],
          6,
        );
        const { output, status } = await runCallidescope(workspaceRoot, [
          "measure",
          "--config",
          path.join(workspaceRoot, "callidescope.config.json"),
          "--check",
          "breadth",
          "--maximum-callable-breadth",
          "1",
        ]);

        expect(status).toBe(1);
        expect(output).toContain("Found callables calling too much directly");
      });

      it.each([
        ["no command", [], "Usage: callidescope"],
        ["an unknown command", ["trace"], "unknown command 'trace'"],
        ["the old command name", ["callidescope"], "unknown command"],
        ["the old flags", ["--check", "depth"], "unknown option '--check'"],
      ])(
        "prints the help and fails on %s",
        async (_name, commandArguments, reason) => {
          expect.hasAssertions();

          const { output, status } = await runCallidescope(
            writeWorkspace(),
            commandArguments,
          );

          expect(status).toBe(1);
          expect(output).toContain(reason);
          expect(output).toContain("measure [options]");
          expect(output).toContain("compare [options]");
        },
      );

      // The configuration is never searched for: a workspace holding a
      // perfectly good `callidescope.config.json` beside the cwd is still
      // refused when the command line does not name it.
      it.each([["measure"], ["compare"], ["depth"], ["breadth"], ["limits"]])(
        "refuses `%s` with no --config, even beside a configuration file",
        async (command) => {
          expect.hasAssertions();

          const workspaceRoot = writeWorkspace([
            readableProjectFiles("readable"),
          ]);

          const { output, status } = await runCallidescope(workspaceRoot, [
            command,
          ]);

          expect(status).not.toBe(0);
          expect(output).toContain("--config");
        },
      );

      it("fails a workspace whose only project cannot be read", async () => {
        expect.hasAssertions();

        // The regression. This used to print the parsing failure and exit 0,
        // so the depth gate passed for having traced nothing at all.
        const workspaceRoot = writeWorkspace([
          unreadableProjectFiles("broken"),
        ]);

        const { status } = await runCallidescope(workspaceRoot);

        expect(status).toBe(1);
      });

      it("fails a workspace holding one unreadable project among readable ones", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([
          readableProjectFiles("readable"),
          unreadableProjectFiles("broken"),
        ]);

        const { output, status } = await runCallidescope(workspaceRoot);

        // Fails on the project it could not read, rather than on anything it
        // measured through a workspace that was missing one.
        expect(status).toBe(1);
        expect(output).toContain("Rejected a project it could not read");
      });

      it("fails an explicitly addressed component tree over its render-depth limit", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([reactProjectFiles("react", 1)]);
        const { output, status } = await runCallidescope(workspaceRoot, [
          "measure",
          "--config",
          path.join(workspaceRoot, "callidescope.config.json"),
          "--check",
          "component-depth",
        ]);

        expect(status).toBe(1);
        expect(output).toContain("component-depth");
        expect(output).toContain("4 > 1");
      });

      it.each([
        ["compare", "-d"],
        ["measure", "-d"],
        ["measure", "--entry-point-addresses"],
        ["measure", "--entry-point-decorators"],
        ["measure", "--exclude"],
        ["measure", "--exclude-callees"],
        ["measure", "--format"],
        ["measure", "--json"],
        ["measure", "--markdown"],
        ["measure", "--mermaid"],
      ])("refuses %s %s with no value, with a reason", async (name, flag) => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([
          readableProjectFiles("readable"),
        ]);
        const { output, status } = await runCallidescope(workspaceRoot, [
          name,
          "--config",
          path.join(workspaceRoot, "callidescope.config.json"),
          flag,
        ]);

        expect(status).toBe(1);
        expect(output).toContain("argument missing");
        expect(output).not.toContain("    at ");
      });

      it("passes an explicitly addressed component tree at its render-depth limit", async () => {
        expect.hasAssertions();

        const workspaceRoot = writeWorkspace([reactProjectFiles("react", 5)]);
        const { status } = await runCallidescope(workspaceRoot, [
          "measure",
          "--config",
          path.join(workspaceRoot, "callidescope.config.json"),
          "--check",
          "component-depth",
        ]);

        expect(status).toBe(0);
      });
    },
    SPAWNED_RUN_TIMEOUT,
  );
});
