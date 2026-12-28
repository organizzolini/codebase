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

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

/**
 * A workspace with other names throughout: projects declared by `package.json` alone, the root among them, no `production` input, and a build called `compile`.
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
    const inputs = [{ analyses: ["size"], include: ["out/**"], name: "Out" }];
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
    const compile =
      "node -e \"fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/a.js','1')\"";

    write({
      ".gitignore": "node_modules/\n.nx/\nout/\n",
      "nx.json": {
        ...(JSON.parse(read("nx.json")) as object),
        defaultBase: "main",
        // Common elsewhere: documentation is no source.
        namedInputs: { source: ["default", "!{projectRoot}/**/*.md"] },
      },
      "package.json": {
        ...(JSON.parse(read("package.json")) as object),
        name: "@shop/everything",
        nx: {},
        scripts: { compile },
      },
      "packages/plain/package.json": {
        name: "plain",
        scripts: { compile },
      },
      "packages/plain/README.md": "# Plain\n",
      "packages/plain/sizes.config.mjs": `export default ${JSON.stringify(configuration)};\n`,
      "pnpm-workspace.yaml": `${read("pnpm-workspace.yaml")}packages:\n  - packages/*\n`,
      "README.md": "# Everything\n",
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
