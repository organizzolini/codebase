import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { findUndeclaredImports } from "@codebase/testing/end-to-end";

import {
  projectFiles,
  usePackedCodependix,
  writeRepository,
} from "./packed-workspace";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/** Each project, and the projects the first commit has it depend on. */
const PROJECTS = { a: ["b"], b: ["c"], c: [] };

describe("the packed codependix command", () => {
  const { codependix, installNestjs, packed } = usePackedCodependix();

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
        "packages/a/pyproject.toml": '[project]\nname = "a"\n',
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

    expect(text).toMatch(
      /\*\*TypeScript\*\*[^]*other\.ts[^]*\*\*Python\*\*[^]*first\.py/u,
    );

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
      "python declares rules, but no project of the workspace is a Python project with a .py file",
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
