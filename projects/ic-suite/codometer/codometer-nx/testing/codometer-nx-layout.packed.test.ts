import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import {
  installedVersion,
  usePackedRegistry,
} from "@codebase/testing/end-to-end";

import type {
  CommandResult,
  ConsumerWorkspace,
} from "@codebase/testing/end-to-end";

/** A build from a file no measure hashes. */
const compileTo = (folder: string): string =>
  `node -e "fs.mkdirSync('${folder}',{recursive:true});fs.copyFileSync('code.txt','${folder}/a.js')"`;

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/**
 * A workspace with other names throughout: projects declared by `package.json` alone, the root among them, a source input that names `src` alone, and a build called `compile`.
 */
describe("the codometer plugin in a workspace laid out another way", () => {
  const registry = usePackedRegistry({
    localScopes: ["@codometer"],
    packages: [
      "@codometer/input",
      "@codometer/interface",
      "@codometer/core",
      "@codometer/nx",
      "@codometer/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  function locate(file: string): string {
    return path.join(workspace.directory, file);
  }

  function read(file: string): string {
    return fs.readFileSync(locate(file), "utf8");
  }

  /** Writes files, JSON where the contents are no text. */
  function write(files: Record<string, object | string>): void {
    for (const [file, contents] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(locate(file)), { recursive: true });
      fs.writeFileSync(
        locate(file),
        typeof contents === "string" ? contents : JSON.stringify(contents),
      );
    }
  }

  async function runTarget(target: string): Promise<CommandResult> {
    return workspace
      .command("nx", ["run", target, "--outputStyle=static"])
      .withEnvironment({ NX_DAEMON: "false" })
      .withTimeout(240_000)
      .run();
  }

  async function git(...args: readonly string[]): Promise<void> {
    const result = await workspace
      .command("git", [
        "-c",
        "user.name=test",
        "-c",
        "user.email=test@example.com",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ])
      .run();

    expect(result).toMatchObject({ exitCode: 0 });
  }

  beforeAll(async () => {
    workspace = await registry.runner.createWorkspace({
      dependencies: { nx: installedVersion(WORKSPACE_ROOT, "nx") },
      packages: ["@codometer/nx"],
    });
    workspace.registerPlugin("@codometer/nx", {
      buildTargetName: "compile",
      configurationPath: "sizes.config.mjs",
      projectConfigurationPath: "sizes.config.mjs",
      sourceInput: "source",
    });
    const outputs = [
      { path: "sizes.json", type: "json" },
      { path: "README.md", type: "markdown" },
    ];
    const inputs = [
      {
        analyses: ["size"],
        compression: "none",
        include: ["out/**"],
        name: "Out",
      },
    ];
    const configuration = { format: "markdown", inputs, outputs };
    const changes = {
      projects: {
        configuration: "sizes.config.mjs",
        marker: "**/package.json",
      },
      types: [
        {
          emoji: "🧱",
          files: "**/*.module.ts",
          label: "module",
          plural: "modules",
        },
      ],
    };
    // As this repository's bundles are: built outside their own project.
    const plain = {
      ...configuration,
      inputs: inputs.map((input) => ({
        ...input,
        directory: "../../dist/plain",
        include: ["**"],
      })),
    };

    write({
      ".gitignore": "node_modules/\n.nx/\nout/\ndist/\n",
      "code.txt": "1",
      "nx.json": {
        ...(JSON.parse(read("nx.json")) as object),
        defaultBase: "main",
        namedInputs: { source: ["{projectRoot}/src/**/*"] },
        targetDefaults: { compile: { outputs: ["{projectRoot}/out"] } },
      },
      "package.json": {
        ...(JSON.parse(read("package.json")) as object),
        name: "@shop/everything",
        nx: {},
        scripts: { compile: compileTo("out") },
      },
      "packages/loose/out/a.js": "1",
      "packages/loose/package.json": { name: "loose" },
      "packages/loose/sizes.config.mjs": `export default ${JSON.stringify(configuration)};\n`,
      "packages/own/code.txt": "1",
      "packages/own/package.json": {
        name: "own",
        nx: {},
        scripts: { compile: compileTo("out") },
      },
      // Writes its report into the build it weighs, and one source has no file.
      "packages/own/sizes.config.mjs": `export default ${JSON.stringify({
        ...configuration,
        inputs: [
          ...inputs,
          { analyses: ["language"], include: ["src/**/*.sql"], name: "SQL" },
        ],
        outputs: [{ path: "out/sizes.json", type: "json" }],
      })};\n`,
      "packages/plain/code.txt": "1",
      "packages/plain/package.json": {
        name: "plain",
        nx: {
          targets: { compile: { outputs: ["{workspaceRoot}/dist/plain"] } },
        },
        scripts: { compile: compileTo("../../dist/plain") },
      },
      "packages/plain/README.md": "# Plain\n",
      "packages/plain/sizes.config.mjs": `import { limits } from "../../shared/limits.mjs";\nexport default { ...${JSON.stringify(plain)}, limits };\n`,
      "pnpm-workspace.yaml": `${read("pnpm-workspace.yaml")}packages:\n  - packages/*\n`,
      "README.md": "# Everything\n",
      "shared/limits.mjs": "export const limits = [];\n",
      "sizes.config.mjs": `export default ${JSON.stringify({ ...configuration, changes })};\n`,
    });
    await git("init", "--initial-branch=main");
    await git("add", "--all");
    await git("commit", "--message=first");
  });

  it.each([
    ["a package", "plain", "packages/plain"],
    ["the root", "@shop/everything", "."],
  ])(
    "restores from the cache every file %s wrote, but nothing over an edit",
    async (_project, name, root) => {
      expect.hasAssertions();

      const target = `${name}:codometer-measure-build:write`;
      const [readme, sizes] = [
        path.join(root, "README.md"),
        path.join(root, "sizes.json"),
      ];

      const first = await runTarget(target);

      expect(first).toMatchObject({ exitCode: 0 });

      // The run changed what it hashes, so only the next one settles.
      const second = await runTarget(target);
      const written = read(readme);

      expect(second).toMatchObject({ exitCode: 0 });
      expect(written).toContain("codometer:start");
      expect(read(sizes)).toContain("Out");

      fs.rmSync(locate(sizes));
      const third = await runTarget(target);

      expect(third.stdout).toContain("Nx read the output from the cache");
      expect(read(sizes)).toContain("Out");
      expect(read(readme)).toBe(written);

      write({ [readme]: `${written}\nEdited by hand.\n` });
      const fourth = await runTarget(target);

      expect(fourth).toMatchObject({ exitCode: 0 });
      expect(read(readme)).toContain("Edited by hand.");
    },
    900_000,
  );

  it.each([
    ["outside its project", "plain", "packages/plain"],
    ["within its project", "@shop/everything", "."],
  ])(
    "measures anew when a build %s writes more",
    async (_place, name, root) => {
      expect.hasAssertions();

      const target = `${name}:codometer-measure-build`;
      const cached = "Nx read the output from the cache";

      await runTarget(target);

      await expect(runTarget(target)).resolves.toMatchObject({
        stdout: expect.stringContaining(cached) as string,
      });

      // The build runs again, while every source stays as it was.
      write({ [path.join(root, "code.txt")]: "12345678901234567890" });
      const grown = await runTarget(target);

      expect(grown.stdout).not.toContain(cached);
      expect(read(path.join(root, "sizes.json"))).toContain('"value": 20');
    },
    900_000,
  );

  it("measures anew when a limit it imports changes, or its own configuration does", async () => {
    expect.hasAssertions();

    const target = "plain:codometer-measure-build";
    const limit = (value: number): string =>
      `[{ metric: "Out.size", value: ${value} }]`;

    await expect(runTarget(target)).resolves.toMatchObject({ exitCode: 0 });

    write({ "shared/limits.mjs": `export const limits = ${limit(10)};\n` });
    const imported = await runTarget(target);

    expect(imported.exitCode).not.toBe(0);

    write({ "shared/limits.mjs": "export const limits = [];\n" });

    await expect(runTarget(target)).resolves.toMatchObject({ exitCode: 0 });

    const configuration = read("packages/plain/sizes.config.mjs");
    write({
      "packages/plain/sizes.config.mjs": configuration.replace(
        "limits }",
        `limits: ${limit(10)} }`,
      ),
    });
    const own = await runTarget(target);

    expect(own.exitCode).not.toBe(0);

    write({ "packages/plain/sizes.config.mjs": configuration });
  }, 900_000);

  it("measures the source of the root anew when a project inside it changes", async () => {
    expect.hasAssertions();

    const target = "@shop/everything:codometer-measure";
    const cached = "Nx read the output from the cache";

    await runTarget(target);

    await expect(runTarget(target)).resolves.toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining(cached) as string,
    });

    write({ "packages/plain/notes.ts": "export const note = 1;\n" });
    const changed = await runTarget(target);

    expect(changed).toMatchObject({ exitCode: 0 });
    expect(changed.stdout).not.toContain(cached);
  }, 900_000);

  it("reads the build measure of the root anew when the source of a project inside it changes", async () => {
    expect.hasAssertions();

    const target = "@shop/everything:codometer-measure-build";
    const cached = "Nx read the output from the cache";

    await runTarget(target);

    await expect(runTarget(target)).resolves.toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining(cached) as string,
    });

    write({ "packages/plain/more.ts": "export const more = 1;\n" });
    const changed = await runTarget(target);

    expect(changed).toMatchObject({ exitCode: 0 });
    expect(changed.stdout).not.toContain(cached);
  }, 900_000);

  it("takes no report of its own for a change, though it writes it into the build it weighs", async () => {
    expect.hasAssertions();

    const target = "own:codometer-measure-build";
    const cached = "Nx read the output from the cache";
    const report = "packages/own/out/sizes.json";

    await expect(runTarget(target)).resolves.toMatchObject({ exitCode: 0 });

    expect(read(report)).toContain("Out");

    await expect(runTarget(target)).resolves.toMatchObject({
      stdout: expect.stringContaining(cached) as string,
    });

    write({ "packages/own/code.txt": "12345678901234567890" });
    const grown = await runTarget(target);

    expect(grown.stdout).not.toContain(cached);
    expect(read(report)).toContain('"value": 20');
  }, 900_000);

  it("passes no breached limit from the cache where an input counts what no target builds", async () => {
    expect.hasAssertions();

    const target = "counted:codometer-measure-build";
    const constants = (count: number): string =>
      Array.from(
        { length: count },
        (_constant, index) => `export const c${index} = 1;\n`,
      ).join("");
    write({
      "packages/counted/out/a.js": constants(1),
      "packages/counted/package.json": { name: "counted" },
      "packages/counted/sizes.config.mjs": `export default ${JSON.stringify({
        format: "json",
        inputs: [
          { analyses: ["language"], include: ["out/**/*.js"], name: "Out" },
        ],
        limits: [{ metric: "Out.javascript.constants", value: 2 }],
      })};\n`,
    });
    const first = await runTarget(target);

    expect(first.exitCode).not.toBe(0);

    write({ "packages/counted/out/a.js": constants(4) });
    const grown = await runTarget(target);

    expect(grown.exitCode).not.toBe(0);
    expect(grown.stdout + grown.stderr).toContain("may be old");

    // Built, it is measured, and the limit judges each build.
    write({
      "packages/counted/code.txt": constants(1),
      "packages/counted/package.json": {
        name: "counted",
        nx: {},
        scripts: { compile: compileTo("out") },
      },
    });

    await expect(runTarget(target)).resolves.toMatchObject({ exitCode: 0 });

    write({ "packages/counted/code.txt": constants(4) });
    const breached = await runTarget(target);

    expect(breached.exitCode).not.toBe(0);
    expect(breached.stdout).toContain("constants");
  }, 900_000);

  it("fails a project that weighs what no target builds, naming the option", async () => {
    expect.hasAssertions();

    const result = await runTarget("loose:codometer-measure-build");

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout + result.stderr).toContain("buildTargetName");
  }, 900_000);

  it("names the root in a change report as its manifest does, and finds each saved report", async () => {
    expect.hasAssertions();

    write({
      "packages/plain/src/a.module.ts": "export const a = 1;\n",
      "src/b.module.ts": "export const b = 1;\n",
    });
    const result = await runTarget("@shop/everything:codometer-compare");

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("@shop/everything");
    expect(result.stdout).toContain("`plain`");
    expect(result.stdout).not.toContain("codebase`");
  }, 900_000);

  it("caches no measure where there is no repository to say what is ignored", async () => {
    expect.hasAssertions();

    const target = "plain:codometer-measure";
    const aside = locate("node_modules/.git-aside");
    fs.renameSync(locate(".git"), aside);

    try {
      await runTarget(target);
      const second = await runTarget(target);

      expect(second).toMatchObject({ exitCode: 0 });
      expect(second.stdout).not.toContain("Nx read the output from the cache");
      expect(second.stderr).toContain("not a git repository");
    } finally {
      fs.renameSync(aside, locate(".git"));
    }
  }, 900_000);

  it("fails a change report whose marker finds no project", async () => {
    expect.hasAssertions();

    write({
      "sizes.config.mjs": read("sizes.config.mjs").replace(
        "**/package.json",
        "apps/*/project.json",
      ),
    });
    const result = await runTarget("@shop/everything:codometer-compare");

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout + result.stderr).toContain(
      "neither side holds a project",
    );
  }, 900_000);
});
