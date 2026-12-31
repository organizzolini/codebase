import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";

import {
  projectFiles,
  usePackedCodependix,
  writeRepository,
} from "./packed-workspace";

import type { CodependixConfiguration } from "@codependix/interface";

/** The npm package that holds this machine's Node binary. */
const NODE_PACKAGE = `node-${process.platform === "darwin" ? "bin-" : ""}${process.platform}-${process.arch}`;

/** A module, and one that imports it. */
const USERS = `import { Module } from "@nestjs/common";

@Module({})
export class UsersModule {}
`;

/** Rules which `AppModule` importing `UsersModule` breaks, as proof it was read. */
const RULES: Partial<CodependixConfiguration> = {
  boundaries: {
    nestjsModules: [
      {
        from: { id: ["AppModule"] },
        kind: "forbid",
        name: "app-alone",
        to: { id: ["UsersModule"] },
      },
    ],
  },
};

describe("the packed codependix command, loading projects", () => {
  const { codependix, installNestjs, packed } = usePackedCodependix();

  /** `AppModule`, after the statements given, importing `UsersModule`. */
  function appModule(users: string, before = "", after = ""): string {
    return `import { Module } from "@nestjs/common";
import { UsersModule } from "${users}";
${before}
@Module({ imports: [UsersModule] })
export class AppModule {}
${after}`;
  }

  /** A NestJS project's files, with a manifest of its own. */
  function nestjsProject(
    name: string,
    sources: Record<string, string>,
    manifest: Record<string, unknown> = {},
  ): Record<string, string> {
    return {
      [`packages/${name}/package.json`]: JSON.stringify({
        dependencies: { "@nestjs/core": "*" },
        name,
        ...manifest,
      }),
      [`packages/${name}/project.json`]: JSON.stringify({ name }),
      [`packages/${name}/tsconfig.json`]: JSON.stringify({
        compilerOptions: {
          emitDecoratorMetadata: true,
          experimentalDecorators: true,
        },
      }),
      ...Object.fromEntries(
        Object.entries(sources).map(([file, text]) => [
          `packages/${name}/src/${file}`,
          text,
        ]),
      ),
    };
  }

  /** The lowest Node the package claims, installed from npm. */
  async function installLowestNode(): Promise<string> {
    const manifest = JSON.parse(
      fs.readFileSync(
        path.join(
          packed.directory,
          "node_modules/@codependix/cli/package.json",
        ),
        "utf8",
      ),
    ) as { engines: { node: string } };
    const version = /\d+\.\d+\.\d+/u.exec(manifest.engines.node)?.[0];
    const directory = createTemporaryDirectory("codependix-lowest-node");
    const installed = await packed
      .command("npm", [
        "install",
        "--prefix",
        directory,
        `${NODE_PACKAGE}@${version}`,
      ])
      .run();

    expect(installed.exitCode).toBe(0);

    return path.join(directory, "node_modules", NODE_PACKAGE, "bin/node");
  }

  /** Measures a workspace with one version of Node. */
  async function measureWith(
    node: string,
    directory: string,
  ): Promise<Awaited<ReturnType<typeof codependix>>> {
    return packed
      .command(node, [
        path.join(
          packed.directory,
          "node_modules/@codependix/cli/dist/src/codependix-cli.main.js",
        ),
        "measure",
        "--config",
        path.join(directory, "codependix.config.json"),
      ])
      .inDirectory(directory)
      .run();
  }

  it("loads CommonJS and ES module projects on this Node and the lowest it claims", async () => {
    expect.hasAssertions();

    const lowest = await installLowestNode();
    const files = {
      // As NestJS generates one: CommonJS, with imports that name no extension.
      ...nestjsProject("common", {
        "app.module.ts": appModule("./users.module"),
        "users.module.ts": USERS,
      }),
      // An import `tsc` leaves out, which only its types tell.
      ...nestjsProject(
        "modern",
        {
          "app.module.ts": appModule(
            "./users.module.js",
            `import { Inject, Injectable } from "@nestjs/common";
import { Repository } from "./repository.js";

@Injectable()
export class Reader {
  constructor(@Inject("REPOSITORY") readonly repository: Repository) {}
}
`,
          ),
          "repository.ts": "export interface Repository { name: string }\n",
          "users.module.ts": USERS,
        },
        { type: "module" },
      ),
    };
    const directory = writeRepository(files, undefined, RULES);
    installNestjs(directory);

    for (const node of [process.execPath, lowest]) {
      const result = await measureWith(node, directory);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).not.toContain("Could not load");
      expect(result.stderr).toContain("nestjsModules common: app-alone");
      expect(result.stderr).toContain("nestjsModules modern: app-alone");
    }
  });

  it("runs an ES module project once, whatever it throws, and warns of a rejection", async () => {
    expect.hasAssertions();

    const lowest = await installLowestNode();
    const directory = writeRepository(
      {
        ...nestjsProject(
          "parsing",
          {
            "app.module.ts": `import { appendFileSync } from "node:fs";
appendFileSync("ran", "x");
JSON.parse("");
`,
          },
          { type: "module" },
        ),
        ...nestjsProject(
          "rejecting",
          {
            "app.module.ts": appModule(
              "./users.module.js",
              'void Promise.reject(new Error("no database"));\n',
            ),
            "users.module.ts": USERS,
          },
          { type: "module" },
        ),
      },
      undefined,
      RULES,
    );
    installNestjs(directory);

    for (const node of [process.execPath, lowest]) {
      fs.rmSync(path.join(directory, "ran"), { force: true });
      const result = await measureWith(node, directory);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain(
        "Could not load parsing, at src/app.module.ts: Unexpected end of JSON input",
      );
      expect(result.stderr).toContain("nestjsModules rejecting: app-alone");
      expect(result.stderr).toMatch(
        /did not handle.*"project":"rejecting","reason":"no database"/u,
      );
      expect(fs.readFileSync(path.join(directory, "ran"), "utf8")).toBe("x");
    }
  });

  it("starts no application its projects start, and ends with a server left open", async () => {
    expect.hasAssertions();

    const files = {
      ...nestjsProject(
        "awaited",
        {
          "app.module.ts": appModule("./users.module.js"),
          "main.ts": `import { writeFileSync } from "node:fs";
import { Module } from "@nestjs/common";
import { NestFactory as Factory } from "@nestjs/core";
import { AppModule } from "./app.module.js";

@Module({})
export class MainModule {}

const application = await Factory.create(AppModule);
await application.listen(0, () => {
  writeFileSync("started", "");
});
`,
          "users.module.ts": USERS,
        },
        { type: "module" },
      ),
      ...nestjsProject("called", {
        "app.module.ts": appModule(
          "./users.module",
          `import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { NestFactory } from "@nestjs/core";
createServer().listen(0);
`,
          `void NestFactory.create(AppModule).then(() => {
  writeFileSync("started", "");
});
`,
        ),
        "users.module.ts": USERS,
      }),
    };
    const directory = writeRepository(files, undefined, RULES);
    installNestjs(directory);

    const measured = await codependix(directory, ["measure"]);

    expect(measured.exitCode).toBe(1);
    expect(measured.stderr).toContain("nestjsModules awaited: app-alone");
    expect(measured.stderr).toContain("nestjsModules called: app-alone");

    const compared = await codependix(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(fs.existsSync(path.join(directory, "started"))).toBe(false);
  });

  it("follows a tsconfig that only references others, as Nx writes it", async () => {
    expect.hasAssertions();

    const solution = {
      "packages/web/project.json": JSON.stringify({ name: "web" }),
      "packages/web/src/first.ts":
        'import "./second";\nexport const first = 1;\n',
      "packages/web/tsconfig.json": JSON.stringify({
        files: [],
        include: [],
        references: [{ path: "./tsconfig.lib.json" }],
      }),
      "packages/web/tsconfig.lib.json": JSON.stringify({ include: ["src"] }),
    };
    const directory = writeRepository(
      {
        ...solution,
        "packages/web/src/second.ts": "export const second = 1;\n",
      },
      { "packages/web/src/second.ts": 'import "./first";\n' },
      {
        boundaries: {
          fileImports: { typescript: [{ kind: "acyclic", name: "no-cycles" }] },
        },
      },
    );
    const measured = await codependix(directory, ["measure"]);

    expect(measured.exitCode).toBe(1);
    expect(measured.stderr).toContain("src/first.ts → src/second.ts");

    const compared = await codependix(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stdout).toContain("**Dependencies:** 1 added");
    expect(compared.stdout).toContain("**Cycles:** 1 new");
  });

  it("names a project that cannot load, and leaves it out under exclude", async () => {
    expect.hasAssertions();

    const files = {
      ...nestjsProject("broken", {
        "app.module.ts": `throw new Error("no database");\n`,
      }),
      ...nestjsProject("web", {
        "app.module.ts": appModule("./users.module"),
        "users.module.ts": USERS,
      }),
    };
    const blocked = writeRepository(files, undefined, RULES);
    installNestjs(blocked);

    const failures = [
      await codependix(blocked, ["measure"]),
      await codependix(blocked, ["compare"]),
    ];

    for (const failed of failures) {
      expect(failed.exitCode).toBe(1);
      expect(failed.stderr).toMatch(
        /Could not load broken, at src\/app\.module\.ts: no database\. Name the project in `exclude`/u,
      );
    }

    const directory = writeRepository(files, undefined, {
      ...RULES,
      exclude: ["broken"],
    });
    installNestjs(directory);

    const measured = await codependix(directory, ["measure"]);

    expect(measured.stderr).not.toContain("Could not load");
    expect(measured.stderr).toMatch(
      /Judged no project that `exclude` names.*"projects":\["broken"\]/u,
    );
    expect(measured.stderr).toContain("nestjsModules web: app-alone");

    const compared = await codependix(directory, ["compare"]);

    expect(compared.exitCode).toBe(0);
    expect(compared.stderr).not.toContain("Could not load");
  });

  it("reads modules in JavaScript, behind a decorator, and no stray script", async () => {
    expect.hasAssertions();

    const directory = writeRepository(
      {
        ...nestjsProject("plain", {
          "app.module.js": `const { Module } = require("@nestjs/common");
const { UsersModule } = require("./users.module");
class AppModule {}
Module({ imports: [UsersModule] })(AppModule);
exports.AppModule = AppModule;
`,
          "users.module.js": `const { Module } = require("@nestjs/common");
class UsersModule {}
Module({})(UsersModule);
exports.UsersModule = UsersModule;
`,
        }),
        ...nestjsProject("wrapped", {
          "application.ts": `import { Feature } from "./feature";
import { UsersModule } from "./users.module";

@Feature({ imports: [UsersModule] })
export class AppModule {}
`,
          "feature.ts": `import { Module, ModuleMetadata } from "@nestjs/common";
export const Feature = (metadata: ModuleMetadata) => Module(metadata);
`,
          "users.module.ts": USERS,
        }),
        ...projectFiles("scripted", []),
        "packages/scripted/release.py": "import release\n",
      },
      undefined,
      {
        boundaries: {
          ...RULES.boundaries,
          fileImports: { python: [{ kind: "acyclic", name: "no-cycles" }] },
        },
      },
    );
    installNestjs(directory);

    const result = await codependix(directory, ["measure"]);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toContain("nestjsModules plain: app-alone");
    expect(result.stderr).toContain("nestjsModules wrapped: app-alone");
    expect(result.stderr).toContain(
      "no project of the workspace is a Python project with a .py file",
    );
    expect(result.stderr).not.toContain("no-cycles");
  });

  it("names a project whose graph is empty, with the reason, and passes no rule on it", async () => {
    expect.hasAssertions();

    const directory = writeRepository(
      nestjsProject("web", { "users.module.ts": USERS }),
      undefined,
      { ...RULES, nestjsModules: { sourceFolder: "source" } },
    );
    installNestjs(directory);

    const result = await codependix(directory, ["measure"]);

    expect(result.exitCode).toBe(1);
    expect(result.stderr).toMatch(/"project":"web","reason":"no such folder/u);
    expect(result.stderr).toContain(
      "no project of the workspace is a NestJS project with a module",
    );
    expect(result.stderr).not.toContain("Verified");
  });
});
