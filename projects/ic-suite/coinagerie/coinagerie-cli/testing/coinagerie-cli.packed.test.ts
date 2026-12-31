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

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

describe("the packed coinagerie command", () => {
  const packed = usePackedSandbox({
    binary: "coinagerie",
    packages: [
      "@coinagerie/cli",
      "@coinagerie/core",
      "@coinagerie/input",
      "@coinagerie/interface",
      "@coinagerie/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Writes a project whose source names `orbit` and `planner`; returns its directory. */
  function writeProject(): string {
    const directory = createTemporaryDirectory("coinagerie-packed-project");

    fs.mkdirSync(path.join(directory, "src"));
    fs.writeFileSync(
      path.join(directory, "coinagerie.config.mjs"),
      'export default { exclude: { paths: ["coinagerie.config.mjs"] } };\n',
    );
    fs.writeFileSync(
      path.join(directory, "src/orbit-planner.ts"),
      "export const orbitPlanner = 1;\n",
    );

    return directory;
  }

  /** A workspace in a subfolder of its repository, whose second commit adds a word to its one project. */
  function writeRepository(): string {
    const root = createTemporaryDirectory("coinagerie-packed-repository");
    const directory = path.join(root, "workspace");

    writeFileTree(directory, {
      ".gitignore": "node_modules\n",
      "app/coinagerie.config.mjs":
        'export default { exclude: { paths: ["coinagerie.config.mjs"] } };\n',
      "app/orbit.ts": "export const orbit = 1;\n",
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
    writeFileTree(directory, {
      "app/comet.ts": "export const comet = 1;\n",
    });
    commit("second");
    // A comparison needs installed packages, which both sides link to.
    // As pnpm leaves a root that depends on nothing: its store alone.
    writeFileTree(directory, {
      "node_modules/.pnpm/installed@1.0.0/node_modules/installed/index.js": "",
    });

    return directory;
  }

  /** Runs `measure` in `directory`, naming the configuration it never searches for. */
  async function measure(
    directory: string,
    args: readonly string[],
  ): Promise<CommandResult> {
    return packed.run(directory, [
      "measure",
      "--config",
      "coinagerie.config.mjs",
      ...args,
    ]);
  }

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@coinagerie", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("prints JSON alone on standard output", async () => {
    expect.hasAssertions();

    // Has the run log a line, which would spoil the JSON on standard output.
    const result = await packed
      .command(path.join(packed.directory, "node_modules/.bin/coinagerie"), [
        "measure",
        "--config",
        "coinagerie.config.mjs",
        "--format",
        "json",
      ])
      .inDirectory(writeProject())
      .withEnvironment({ LOG_LEVEL: "debug" })
      .run();

    expect(result.exitCode).toBe(0);
    expect(result.stderr).toContain("Printed the words");
    expect(JSON.stringify(JSON.parse(result.stdout))).toContain("orbit");
  });

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("coinagerie", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
  });

  it("prints the help and fails when no command is named", async () => {
    expect.hasAssertions();

    const result = await packed.command("coinagerie", []).run();

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("compare [options]");
  });

  it("prints the words of a project as a glossary", async () => {
    expect.hasAssertions();

    const result = await measure(writeProject(), ["--format", "markdown"]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("- **orbit**:");
    expect(result.stdout).toContain("- **planner**:");
  });

  it("writes a glossary that checks clean, then fails once a word goes missing", async () => {
    expect.hasAssertions();

    const directory = writeProject();
    const glossary = path.join(directory, "WORDS.md");
    const written = await measure(directory, [
      "--output-markdown",
      "WORDS.md",
      "--write",
    ]);

    expect(written.exitCode).toBe(0);
    expect(fs.readFileSync(glossary, "utf8")).toContain("- **orbit**:");

    const clean = await measure(directory, [
      "--output-markdown",
      "WORDS.md",
      "--check",
    ]);

    expect(clean.exitCode).toBe(0);

    fs.writeFileSync(
      path.join(directory, "src/comet-tracker.ts"),
      "export const cometTracker = 1;\n",
    );
    const stale = await measure(directory, [
      "--output-markdown",
      "WORDS.md",
      "--check",
    ]);

    expect(stale.exitCode).toBe(1);
    expect(stale.stderr).toContain("comet");
  });

  it.each(["--check", "--write"])(
    "refuses a %s that reads no file, naming the include, and writes nothing",
    async (mode) => {
      expect.hasAssertions();

      const directory = writeProject();
      const glossary = path.join(directory, "WORDS.json");
      fs.writeFileSync(glossary, '{ "orbit": "A path around." }\n');

      const result = await measure(directory, [
        "--include",
        "missing/**",
        "--output-json",
        "WORDS.json",
        mode,
      ]);

      expect(result.exitCode).toBe(1);
      expect(result.stderr).toContain("missing/**");
      expect(fs.readFileSync(glossary, "utf8")).toContain("A path around.");
    },
  );

  it("compares a workspace below its repository's root with origin's default branch", async () => {
    expect.hasAssertions();

    const directory = writeRepository();
    const compare = async (...flags: string[]): Promise<CommandResult> =>
      packed.run(directory, [
        "compare",
        "--project-configuration-path",
        "coinagerie.config.mjs",
        ...flags,
      ]);

    const changed = await compare();

    expect(changed.exitCode).toBe(0);
    expect(changed.stdout).toMatch(
      /^## 🪙 Coinagerie\n\n\*\*Words:\*\* 1 created/u,
    );
    expect(changed.stdout).toContain("**comet**");

    // An --output naming no file prints, as without it.
    const bare = await compare("--output");

    expect(bare.exitCode).toBe(0);
    expect(bare.stdout).toBe(changed.stdout);

    const unchanged = await compare("--base", "HEAD");

    expect(unchanged.exitCode).toBe(0);
    expect(unchanged.stdout).toBe("No words changed.");

    writeFileTree(directory, {
      "app/coinagerie.config.mjs":
        'export default { include: ["missing/**"] };\n',
    });
    const unread = await compare();

    expect(unread.exitCode).toBe(1);
    expect(unread.stderr).toContain("missing/**");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CoinagerieConfiguration } from "@coinagerie/interface";\nexport const configuration: Partial<CoinagerieConfiguration> = {};\n`,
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
