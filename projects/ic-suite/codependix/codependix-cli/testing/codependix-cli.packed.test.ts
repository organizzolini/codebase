import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import {
  findUndeclaredImports,
  usePackedSandbox,
} from "@codebase/testing/end-to-end";

import type { CommandResult } from "@codebase/testing/end-to-end";
import type { CodependixConfiguration } from "@codependix/interface";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** Each project, and the projects the first commit has it depend on. */
const PROJECTS = { a: ["b"], b: ["c"], c: [] };

/** A second commit that changes no project. */
const NOTES = { "notes.md": "None yet.\n" };

describe("the packed codependix command", () => {
  const packed = usePackedSandbox({
    binary: "codependix",
    packages: [
      "@codependix/core",
      "@codependix/cli",
      "@codependix/input",
      "@codependix/interface",
      "@codependix/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** A project's manifest and its one source file. */
  function projectFiles(
    name: string,
    dependencies: readonly string[],
  ): Record<string, string> {
    return {
      [`packages/${name}/project.json`]: JSON.stringify({
        implicitDependencies: dependencies,
        name,
      }),
      [`packages/${name}/src/index.ts`]: `export const ${name} = 1;\n`,
      [`packages/${name}/tsconfig.json`]: JSON.stringify({
        include: ["src/**/*.ts"],
      }),
    };
  }

  /**
   * An Nx workspace with no plugins in a subfolder of its repository, holding what each of two commits writes.
   */
  function writeRepository(
    first: Record<string, string>,
    second: Record<string, string> = NOTES,
    configuration?: Partial<CodependixConfiguration>,
  ): string {
    const root = createTemporaryDirectory("codependix-packed-repository");
    const directory = path.join(root, "workspace");

    writeFileTree(directory, {
      ".gitignore": "node_modules\n.nx\n",
      "codependix.config.json": JSON.stringify({
        ...configuration,
        projectConfigurationPath: "codependix.config.json",
        projectTsconfigPath: "tsconfig.json",
      }),
      "nx.json": "{}",
      ...first,
    });
    // Git's own variables, set under a hook, would point at this checkout.
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );
    const git = (...args: string[]): void => {
      execFileSync("git", ["-C", root, ...args], {
        env: environment,
        stdio: "pipe",
      });
    };
    const commit = (message: string): void => {
      git("add", "--all");
      git("commit", "--quiet", "--message", message);
    };

    git("init", "--initial-branch", "trunk");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.com");
    git("config", "commit.gpgsign", "false");
    commit("first");
    // As a clone has it, with a default branch that is not `main`.
    git("update-ref", "refs/remotes/origin/trunk", "HEAD");
    git(
      "symbolic-ref",
      "refs/remotes/origin/HEAD",
      "refs/remotes/origin/trunk",
    );
    writeFileTree(directory, second);
    commit("second");
    // A comparison needs installed packages, which both sides link to.
    writeFileTree(directory, { "node_modules/installed/index.js": "" });

    return directory;
  }

  /** Three projects whose second commit makes a cycle a rule forbids. */
  function writeCycle(): string {
    const files = Object.entries(PROJECTS).flatMap(([name, dependencies]) =>
      Object.entries(projectFiles(name, dependencies)),
    );

    return writeRepository(
      Object.fromEntries(files),
      projectFiles("c", ["a"]),
      {
        boundaries: { nxProjects: [{ kind: "acyclic", name: "no-cycles" }] },
      },
    );
  }

  /**
   * A NestJS project as an npm workspace has it: no Nx tag, no root tsconfig, extensionless imports and constructor injection.
   */
  function nestjsFiles(imports: string): Record<string, string> {
    return {
      ...projectFiles("web", []),
      "packages/web/package.json": JSON.stringify({ name: "web" }),
      "packages/web/project.json": JSON.stringify({
        name: "web",
        tags: ["framework:nestjs"],
      }),
      "packages/web/src/app.module.ts": `import { Module } from "@nestjs/common";
import { UsersModule } from "./users.module";

@Module({ imports: [${imports}] })
export class AppModule {}
`,
      "packages/web/src/users.module.ts": `import { Injectable, Module } from "@nestjs/common";
import { ModuleRef } from "@nestjs/core";

@Injectable()
class UsersService {
  constructor(private readonly moduleRef: ModuleRef) {}
}

@Module({ providers: [UsersService] })
export class UsersModule {}
`,
    };
  }

  /** Links the installed NestJS into a workspace, as an install there would. */
  function installNestjs(directory: string): void {
    fs.rmSync(path.join(directory, "node_modules"), { recursive: true });
    fs.symlinkSync(
      path.join(packed.directory, "node_modules"),
      path.join(directory, "node_modules"),
    );
  }

  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  async function codependix(
    directory: string,
    args: readonly string[],
    environment: Record<string, string> = {},
  ): Promise<CommandResult> {
    return packed
      .command(path.join(packed.directory, "node_modules/.bin/codependix"), [
        ...args,
        "--config",
        path.join(directory, "codependix.config.json"),
      ])
      .inDirectory(directory)
      .withEnvironment(environment)
      .run();
  }

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@codependix", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("codependix", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
    expect(result.stdout).toContain("path");
  });

  it("prints the help and fails when no command is named", async () => {
    expect.hasAssertions();

    const result = await packed.command("codependix", []).run();

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("compare [options]");
  });

  it("prints JSON alone on standard output while output logs", async () => {
    expect.hasAssertions();

    const directory = writeCycle();
    const result = await codependix(directory, [
      "measure",
      "--projects",
      "a",
      "--no-dependencies",
      "--format",
      "json",
    ]);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toHaveProperty("boundaries");
    expect(result.stderr).toContain("Verified every declared");
  });

  it("measures, compares and finds a path in a workspace below its repository's root", async () => {
    expect.hasAssertions();

    const directory = writeCycle();
    const measured = await codependix(directory, ["measure"]);

    expect(measured.exitCode).toBe(1);
    expect(`${measured.stdout}${measured.stderr}`).toContain("no-cycles");

    const compared = await codependix(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toMatch(
      /^## 🕸️ Codependix\n\n\*\*Dependencies:\*\* 1 added\n/,
    );
    expect(compared.stdout).toContain("**Cycles:** 1 new");

    const selected = await codependix(directory, [
      "compare",
      "--base",
      "HEAD~1",
      "--projects",
      "c",
    ]);

    expect(selected.exitCode).toBe(0);
    expect(selected.stdout).toContain("**Dependencies:** 1 added");

    const found = await codependix(directory, ["path", "a", "c"]);

    expect(found.exitCode).toBe(0);
    expect(found.stdout).toContain("`a` → `b` → `c`");
  });

  it("names the command that writes a file, in the file", async () => {
    expect.hasAssertions();

    const configuration = {
      nxProjects: { markdown: { anchor: "nx" }, target: "markdown" },
    };
    const directory = writeRepository(
      {
        ...projectFiles("a", []),
        "packages/a/codependix.config.json": JSON.stringify(configuration),
        "packages/a/README.md": "# A\n",
      },
      undefined,
      { include: ["a"] },
    );
    const written = await codependix(directory, ["measure", "--write"]);

    expect(written.exitCode).toBe(0);
    expect(
      fs.readFileSync(path.join(directory, "packages/a/README.md"), "utf8"),
    ).toContain("`codependix measure --write`");
  });

  it("reads decorated modules on both sides of a comparison, with no loader", async () => {
    expect.hasAssertions();

    const directory = writeRepository(
      nestjsFiles(""),
      nestjsFiles("UsersModule"),
      {
        boundaries: {
          nestjsModules: [
            {
              from: { path: ["src/app.module.ts"] },
              kind: "forbid",
              name: "app-alone",
              to: { path: ["src/users.module.ts"] },
            },
          ],
        },
      },
    );
    installNestjs(directory);

    const measured = await codependix(directory, [
      "measure",
      "--format",
      "json",
    ]);

    expect(measured.stderr).toContain("app-alone");
    expect(measured.exitCode).toBe(1);
    expect(JSON.parse(measured.stdout)).toHaveProperty("boundaries");

    const compared = await codependix(directory, ["compare"]);

    expect(compared.stderr).not.toContain("could not be built");
    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toContain("UsersModule");
  });

  it("finds NestJS and Python projects, and modules, by what they contain", async () => {
    expect.hasAssertions();

    const directory = writeRepository(
      {
        "package.json": JSON.stringify({
          dependencies: { "@nestjs/core": "*" },
        }),
        "packages/tools/first.py": "import second\n",
        "packages/tools/project.json": JSON.stringify({ name: "tools" }),
        "packages/tools/second.py": "import first\n",
        "packages/web/lib/application.ts": `import { Module } from "@nestjs/common";
import { Users } from "./users";

@Module({ imports: [Users] })
export default class Application {}
`,
        "packages/web/lib/users.ts": `import { Module } from "@nestjs/common";

@Module({})
export class Users {}
`,
        "packages/web/project.json": JSON.stringify({ name: "web" }),
      },
      undefined,
      {
        boundaries: {
          fileImports: { python: [{ kind: "acyclic", name: "no-cycles" }] },
          nestjsModules: [
            {
              from: { id: ["Application"] },
              kind: "forbid",
              name: "application-alone",
              to: { id: ["Users"] },
            },
          ],
        },
      },
    );
    installNestjs(directory);

    const result = await codependix(
      directory,
      ["measure", "--format", "json"],
      { LOG_LEVEL: "debug" },
    );

    expect(result.exitCode).toBe(1);
    expect(JSON.parse(result.stdout)).toHaveProperty("boundaries");
    expect(result.stderr).toContain("Booted a project's container");
    expect(result.stderr).toContain("application-alone");
    expect(result.stderr).toContain("no-cycles");
  });

  it("draws both languages of a project that has two", async () => {
    expect.hasAssertions();

    const directory = writeRepository(
      {
        ...projectFiles("a", []),
        "packages/a/codependix.config.json": JSON.stringify({
          fileImports: {
            markdown: { anchor: "imports" },
            target: "markdown",
          },
        }),
        "packages/a/first.py": "import second\n",
        "packages/a/README.md": "# A\n",
        "packages/a/second.py": "",
        "packages/a/src/other.ts":
          'import { a } from "./index";\nexport const other = a;\n',
      },
      undefined,
      { include: ["a"] },
    );
    const written = await codependix(directory, ["measure", "--write"]);

    expect(written.exitCode).toBe(0);

    const text = fs.readFileSync(
      path.join(directory, "packages/a/README.md"),
      "utf8",
    );

    expect(text).toContain("first.py");
    expect(text).toContain("other.ts");

    const checked = await codependix(directory, [
      "measure",
      "--check",
      "reports",
    ]);

    expect(checked.exitCode).toBe(0);
  });

  it("never passes rules it had no project to judge on", async () => {
    expect.hasAssertions();

    const rules = [{ kind: "acyclic" as const, name: "no-cycles" }];
    const files = {
      ...projectFiles("a", []),
      "packages/b/project.json": JSON.stringify({ name: "b" }),
    };
    const python = writeRepository(files, undefined, {
      boundaries: { fileImports: { python: rules } },
    });
    const failed = await codependix(python, ["measure"]);

    expect(failed.exitCode).toBe(1);
    expect(failed.stderr).toContain(
      "python declares rules, but no project of the workspace is a Python project",
    );
    expect(failed.stderr).not.toContain("Verified");

    const typescript = writeRepository(files, undefined, {
      boundaries: { fileImports: { typescript: rules } },
    });
    const partial = await codependix(typescript, [
      "measure",
      "--projects",
      "b",
    ]);

    expect(partial.exitCode).toBe(0);
    expect(partial.stderr).toContain("Judged no codependix boundary");
    expect(partial.stderr).not.toContain("Verified");
  });

  it("refuses a repository in which Nx finds no project", async () => {
    expect.hasAssertions();

    const directory = writeRepository({});

    for (const command of [
      ["measure"],
      ["measure", "--write"],
      ["path", "a", "b"],
    ]) {
      const result = await codependix(directory, command);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("Nx found no project in");
    }

    const compared = await codependix(directory, ["compare"]);

    expect(compared.exitCode).toBe(1);
    expect(compared.stderr).toContain("neither side holds a project");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CodependixConfiguration } from "@codependix/interface";\nexport const configuration: Partial<CodependixConfiguration> = {};\n`,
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
