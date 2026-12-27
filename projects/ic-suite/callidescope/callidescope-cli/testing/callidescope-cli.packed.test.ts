import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createFileTree, writeFileTree } from "@codebase/testing";
import {
  findUndeclaredImports,
  usePackedSandbox,
} from "@codebase/testing/end-to-end";

import type { CommandResult } from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** A complete project configuration, in JavaScript because JSON cannot spell `undefined`. */
const PROJECT_CONFIGURATION = `export default {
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
};
`;

describe("the packed callidescope command", () => {
  const packed = usePackedSandbox({
    binary: "callidescope",
    packages: [
      "@callidescope/cli",
      "@callidescope/input",
      "@callidescope/interface",
      "@callidescope/core",
      "@callidescope/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Writes a workspace of one traceable project; returns the workspace directory. */
  function writeWorkspace(): string {
    return createFileTree(
      {
        "callidescope.config.json": JSON.stringify({
          limits: { maximumCallableDepth: 6 },
          projectConfigurationPath: "callidescope.config.js",
          projectTsconfigPath: "tsconfig.json",
        }),
        "packages/readable/callidescope.config.js": PROJECT_CONFIGURATION,
        "packages/readable/src/index.ts":
          "export function entry(): void {\n  helper();\n}\n\nfunction helper(): void {}\n",
        "packages/readable/tsconfig.json": JSON.stringify({
          compilerOptions: { noLib: true, target: "es2022" },
          include: ["src/**/*.ts"],
        }),
      },
      { label: "callidescope-packed-project" },
    );
  }

  /** Makes a repository of a folder, whose one commit is origin's default branch. */
  function commit(root: string): void {
    // Git's own variables, set under a hook, would point at this checkout.
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );
    const commands = [
      ["init", "--initial-branch", "trunk"],
      ["config", "user.name", "Test"],
      ["config", "user.email", "test@example.com"],
      ["config", "commit.gpgsign", "false"],
      ["add", "--all"],
      ["commit", "--quiet", "--message", "first"],
      // As a clone has it, with a default branch that is not `main`.
      ["update-ref", "refs/remotes/origin/trunk", "HEAD"],
      ["symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/trunk"],
    ];

    for (const args of commands) {
      execFileSync("git", ["-C", root, ...args], {
        env: environment,
        stdio: "pipe",
      });
    }
  }

  /** A repository of its own, whose working tree deepens a stack. */
  function writeRepository(): string {
    const directory = writeWorkspace();

    commit(directory);
    fs.writeFileSync(
      path.join(directory, "packages/readable/src/index.ts"),
      "export function entry(): void {\n  helper();\n}\n\nfunction helper(): void {\n  leaf();\n}\n\nfunction leaf(): void {}\n",
    );
    // A comparison needs installed packages, which both sides link to.
    writeFileTree(directory, { "node_modules/installed/index.js": "" });

    return directory;
  }

  /** One package of a workspace as npm lays it out: plain ranges, links at the root. */
  function packageFiles(
    folder: string,
    source: string,
    manifest: { dependencies?: Record<string, string>; name: string },
  ): Record<string, string> {
    return {
      [`${folder}/callidescope.config.js`]: PROJECT_CONFIGURATION,
      [`${folder}/package.json`]: JSON.stringify({
        ...manifest,
        exports: "./src/index.ts",
        type: "module",
        version: "1.0.0",
      }),
      [`${folder}/src/index.ts`]: source,
      [`${folder}/tsconfig.json`]: JSON.stringify({
        compilerOptions: {
          module: "nodenext",
          noLib: true,
          target: "es2022",
        },
        include: ["src/**/*.ts"],
      }),
    };
  }

  /** The two packages of that workspace, one calling into the other by `name`. */
  function writePackages(directory: string, name: string, leaf = ""): void {
    writeFileTree(directory, {
      ...packageFiles(
        "packages/library",
        `export function two(): void {\n  three();\n}\n\nfunction three(): void {${leaf && `\n  ${leaf}();\n`}}\n${leaf && `\nfunction ${leaf}(): void {}\n`}`,
        { name },
      ),
      ...packageFiles(
        "packages/web",
        `import { two } from "${name}";\n\nexport function one(): void {\n  two();\n}\n`,
        { dependencies: { [name]: "^1.0.0" }, name: "@acme/web" },
      ),
    });
  }

  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  async function callidescope(
    directory: string,
    args: readonly string[],
  ): Promise<CommandResult> {
    return packed.run(directory, [
      ...args,
      "--config",
      path.join(directory, "callidescope.config.json"),
    ]);
  }

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("callidescope", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
    expect(result.stdout).toContain("depth");
    expect(result.stdout).toContain("limits");
  });

  it("prints the help and fails when no command is named", async () => {
    expect.hasAssertions();

    const result = await packed.command("callidescope", []).run();

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("compare [options]");
  });

  it("prints JSON alone on standard output while core and output log", async () => {
    expect.hasAssertions();

    const directory = writeWorkspace();

    writeFileTree(directory, {
      "packages/readable/callidescope.config.js": PROJECT_CONFIGURATION.replace(
        "markdown: undefined",
        'markdown: { path: "report.md" }',
      ),
    });

    const result = await callidescope(directory, [
      "measure",
      "--format",
      "json",
      "--write",
    ]);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toHaveProperty("projects");
    // The first line is logged by `core`, the second by `output`.
    expect(result.stderr).toContain("Resolved entry points");
    expect(result.stderr).toContain("Wrote a report");
  });

  it("measures, compares and traces a repository outside the workspace", async () => {
    expect.hasAssertions();

    const directory = writeRepository();
    const measured = await callidescope(directory, ["measure"]);

    expect(measured.exitCode).toBe(0);
    expect(measured.stdout).toContain("# 🔬 Callidescope");

    const compared = await callidescope(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toMatch(
      /^## 🔬 Callidescope\n\n\*\*Call stacks:\*\* 1 deeper/,
    );

    const traced = await callidescope(directory, [
      "depth",
      "--addresses",
      "packages/readable/src/index.ts#entry",
    ]);

    expect(traced.exitCode).toBe(0);
    expect(traced.stdout).toContain("leaf");
  });

  it("follows a renamed package of an npm workspace below its repository's root", async () => {
    expect.hasAssertions();

    const root = createFileTree(
      {
        ".gitignore": "node_modules\n",
        "workspace/callidescope.config.json": JSON.stringify({
          limits: { maximumCallableDepth: 6 },
          projectConfigurationPath: "callidescope.config.js",
          projectTsconfigPath: "tsconfig.json",
        }),
      },
      { label: "callidescope-packed-npm" },
    );
    const directory = path.join(root, "workspace");
    const scope = path.join(directory, "node_modules/@acme");

    writePackages(directory, "@acme/library");
    commit(root);
    fs.mkdirSync(scope, { recursive: true });
    fs.symlinkSync("../../packages/library", path.join(scope, "library"));
    fs.symlinkSync("../../packages/web", path.join(scope, "web"));

    // Not installed again, so nothing in `node_modules` has the new name.
    writePackages(directory, "@acme/tools");
    const renamed = await callidescope(directory, ["compare"]);

    expect(renamed.stdout).toBe("No call stacks changed.");
    expect(renamed.exitCode).toBe(0);

    writePackages(directory, "@acme/tools", "four");
    const deeper = await callidescope(directory, ["compare"]);

    // The stack that starts in the other package is deeper too.
    expect(deeper.stdout).toContain(
      "**Call stacks:** 1 deeper (2 entry points)",
    );
    expect(deeper.exitCode).toBe(0);
  });

  /** Three stacked calls. */
  const CHAIN =
    "export function one(): void {\n  two();\n}\n\nfunction two(): void {\n  three();\n}\n\nfunction three(): void {}\n";

  /** A tsconfig that takes in everything below it. */
  const TSCONFIG = JSON.stringify({
    compilerOptions: { noLib: true, target: "es2022" },
    include: ["**/*.ts"],
  });

  /** Writes a workspace whose configuration is no project's own. */
  function writeLayout(
    files: Record<string, string>,
    configuration: Record<string, unknown> = {},
  ): string {
    return createFileTree(
      {
        "callidescope.config.json": JSON.stringify({
          limits: { maximumCallableDepth: 6 },
          projectConfigurationPath: "callidescope.config.js",
          projectTsconfigPath: "tsconfig.json",
          write: { json: { path: "report.json" } },
          ...configuration,
        }),
        ...files,
      },
      { label: "callidescope-packed-layout" },
    );
  }

  /** The files and deepest stack a run measures of each project, by name. */
  async function measureProjects(
    directory: string,
  ): Promise<Record<string, [files: number, depth: number]>> {
    const result = await callidescope(directory, ["measure", "--write"]);

    expect(result).toMatchObject({ exitCode: 0 });

    const report = fs.readFileSync(path.join(directory, "report.json"), "utf8");
    const { projects } = JSON.parse(report) as {
      projects: {
        projectName: string;
        summary: { fileCount: number; maximumDepth: number };
      }[];
    };

    return Object.fromEntries(
      projects.map(({ projectName, summary }) => [
        projectName,
        [summary.fileCount, summary.maximumDepth],
      ]),
    );
  }

  it("measures, compares and lists a single project at the root, named by a dot", async () => {
    expect.hasAssertions();

    const directory = writeLayout({
      ".gitignore": "node_modules\n",
      "callidescope.config.js": PROJECT_CONFIGURATION,
      "src/index.ts": CHAIN,
      "tsconfig.json": TSCONFIG,
    });
    commit(directory);
    writeFileTree(directory, {
      "node_modules/installed/index.js": "",
      "src/index.ts": CHAIN.replace(
        "three(): void {}",
        "three(): void {\n  four();\n}\n\nfunction four(): void {}",
      ),
    });

    await expect(measureProjects(directory)).resolves.toStrictEqual({
      ".": [1, 4],
    });

    const listed = await callidescope(directory, ["limits"]);

    expect(listed.stdout).toContain("| . |");

    const compared = await callidescope(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toContain("**Call stacks:** 1 deeper");

    fs.rmSync(path.join(directory, "callidescope.config.js"));
    const refused = await callidescope(directory, ["measure"]);

    expect(refused.exitCode).toBe(1);
    expect(refused.stderr).toContain(
      ". is traced but has no callidescope configuration",
    );
  });

  it("traces a root above other projects only when it has a configuration, for its own files", async () => {
    expect.hasAssertions();

    const nested = { "packages/nested": [1, 3] };
    const directory = writeLayout({
      "packages/nested/callidescope.config.js": PROJECT_CONFIGURATION,
      "packages/nested/index.ts": CHAIN,
      "packages/nested/tsconfig.json": TSCONFIG,
      "tools/index.ts":
        "export function tool(): void {\n  own();\n}\n\nfunction own(): void {}\n",
      "tsconfig.json": TSCONFIG,
    });

    await expect(measureProjects(directory)).resolves.toStrictEqual(nested);

    writeFileTree(directory, {
      "callidescope.config.js": PROJECT_CONFIGURATION,
    });

    await expect(measureProjects(directory)).resolves.toStrictEqual({
      ...nested,
      ".": [1, 2],
    });
  });

  it("follows a call into a library with no package.json, in a folder a default no longer hides", async () => {
    expect.hasAssertions();

    const files = {
      "apps/web/callidescope.config.js": PROJECT_CONFIGURATION,
      "apps/web/index.ts":
        'import { one } from "../../libs/output/testing/index";\n\nexport function start(): void {\n  one();\n}\n',
      "apps/web/tsconfig.json": TSCONFIG,
      "libs/output/callidescope.config.js": PROJECT_CONFIGURATION,
      "libs/output/coverage/index.ts": CHAIN,
      "libs/output/project.json": JSON.stringify({ name: "output" }),
      "libs/output/testing/index.ts": CHAIN,
      "libs/output/tsconfig.json": TSCONFIG,
    };

    // By default a `testing` folder is tests, so the call into it is no stack.
    await expect(measureProjects(writeLayout(files))).resolves.toMatchObject({
      "apps/web": [1, 0],
    });
    await expect(
      measureProjects(
        writeLayout(files, { defaultExclude: [], testFolders: [] }),
      ),
    ).resolves.toStrictEqual({ "apps/web": [1, 4], "libs/output": [2, 3] });
  });

  it("keeps to visible folders in its search for projects, and reads what a tsconfig names", async () => {
    expect.hasAssertions();

    const files = {
      ".tools/a/callidescope.config.js": PROJECT_CONFIGURATION,
      ".tools/a/index.ts": CHAIN,
      ".tools/a/tsconfig.json": TSCONFIG,
      ".tools/dist/index.ts": CHAIN,
      ".tools/dist/tsconfig.json": TSCONFIG,
      "app/.hidden/main.ts": CHAIN,
      "app/.hidden/tsconfig.json": TSCONFIG,
      "app/callidescope.config.js": PROJECT_CONFIGURATION,
      "app/tsconfig.json": JSON.stringify({
        ...(JSON.parse(TSCONFIG) as object),
        include: [".hidden/*.ts"],
      }),
    };
    const app = { app: [1, 3] };

    await expect(measureProjects(writeLayout(files))).resolves.toStrictEqual(
      app,
    );

    const { "app/.hidden/tsconfig.json": _nested, ...flat } = files;

    await expect(
      measureProjects(writeLayout(flat, { defaultExclude: ["**/dist/**"] })),
    ).resolves.toStrictEqual({ ...app, ".tools/a": [1, 3] });
  });

  it("fails to compare a workspace without a project, and names a root it leaves out", async () => {
    expect.hasAssertions();

    const directory = writeLayout({ ".gitignore": "node_modules\n" });
    commit(directory);
    writeFileTree(directory, { "node_modules/installed/index.js": "" });
    const compared = await callidescope(directory, ["compare"]);

    expect(compared.exitCode).toBe(1);
    expect(compared.stderr).toContain("neither side holds a project");

    writeFileTree(directory, {
      "nested/callidescope.config.js": PROJECT_CONFIGURATION,
      "nested/index.ts": CHAIN,
      "nested/tsconfig.json": TSCONFIG,
      "tsconfig.json": TSCONFIG,
    });
    const measured = await callidescope(directory, ["measure"]);

    expect(measured.exitCode).toBe(0);
    expect(measured.stdout + measured.stderr).toContain(
      "Skipped the workspace root",
    );
  });

  it("says what is missing when no packages are installed", async () => {
    expect.hasAssertions();

    const directory = writeRepository();
    fs.rmSync(path.join(directory, "node_modules"), { recursive: true });
    const missing = await callidescope(directory, ["compare"]);

    expect(missing.exitCode).toBe(1);
    expect(missing.stderr).toContain("No node_modules folder in");

    fs.writeFileSync(path.join(directory, ".pnp.cjs"), "");
    const unsupported = await callidescope(directory, ["compare"]);

    expect(unsupported.exitCode).toBe(1);
    expect(unsupported.stderr).toContain("Yarn Plug'n'Play");

    // Left behind by a move away from Plug'n'Play, the file means nothing.
    writeFileTree(directory, { "node_modules/installed/index.js": "" });
    const leftover = await callidescope(directory, ["compare"]);

    expect(leftover.stderr).not.toContain("Plug'n'Play");
    expect(leftover.exitCode).toBe(0);
  });

  it("bundles the workspace's private packages", () => {
    const installed = path.join(packed.directory, "node_modules/@callidescope");
    // pnpm symlinks each package, and `fs.globSync` does not follow links.
    const files = fs.readdirSync(installed).flatMap((name) => {
      const directory = fs.realpathSync(path.join(installed, name));

      return fs
        .globSync("dist/**/*.js", { cwd: directory })
        .map((file) => path.join(directory, file));
    });
    const imported = files.filter((file) =>
      /(from|import\()\s*"@codebase\//.test(fs.readFileSync(file, "utf8")),
    );

    expect(files).not.toStrictEqual([]);
    expect(
      fs.existsSync(path.join(packed.directory, "node_modules/@codebase")),
    ).toBe(false);
    expect(imported).toStrictEqual([]);
  });

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@callidescope", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("lists the limits each project resolved", async () => {
    expect.hasAssertions();

    const result = await callidescope(writeWorkspace(), ["limits"]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("packages/readable");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CallidescopeConfiguration } from "@callidescope/interface";\nexport const configuration: Partial<CallidescopeConfiguration> = {};\n`,
    );

    const result = await packed
      .command(process.execPath, [
        path.join(WORKSPACE_ROOT, "node_modules/typescript/bin/tsc"),
        "--noEmit",
        "--strict",
        "--module",
        "esnext",
        "--moduleResolution",
        "bundler",
        "consumer.ts",
      ])
      .run();

    expect(result.stdout).toBe("");
    expect(result.exitCode).toBe(0);
  });
});
