import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import {
  findUndeclaredImports,
  usePackedSandbox,
} from "@codebase/testing/end-to-end";

import type { CodometerReport } from "@codometer/interface";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

describe("the packed codometer command", () => {
  const packed = usePackedSandbox({
    binary: "codometer",
    packages: [
      "@codometer/cli",
      "@codometer/input",
      "@codometer/interface",
      "@codometer/core",
      "@codometer/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Each built file of the packed core: its entries share chunks. */
  function publishedCode(): [file: string, text: string][] {
    const dist = path.join(
      packed.directory,
      "node_modules/@codometer/core/dist",
    );
    const files = fs
      .readdirSync(dist, { encoding: "utf8", recursive: true })
      .filter((file) => file.endsWith(".js") || file.endsWith(".d.ts"));

    expect(files).toContain(path.join("src", "side.js"));

    return files.map((file) => [
      file,
      fs.readFileSync(path.join(dist, file), "utf8"),
    ]);
  }

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("codometer", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
    expect(result.stdout).toContain("configuration");
  });

  it("asks an install for no private snapshot package", () => {
    const core = path.join(packed.directory, "node_modules/@codometer/core");
    const read = (file: string): string =>
      fs.readFileSync(path.join(core, file), "utf8");
    const manifest = JSON.parse(read("package.json")) as Record<
      string,
      Record<string, string> | undefined
    >;

    // pnpm keeps `devDependencies` in a tarball, but no install reads them.
    for (const field of [
      "dependencies",
      "optionalDependencies",
      "peerDependencies",
    ]) {
      expect(manifest[field] ?? {}).not.toHaveProperty("@codebase/processes");
    }

    expect(
      publishedCode().filter(([, text]) =>
        text.includes("@codebase/processes"),
      ),
    ).toStrictEqual([]);
  });

  it("publishes no code or type that mentions GitHub", () => {
    expect(
      publishedCode().filter(([, text]) => /github/i.test(text)),
    ).toStrictEqual([]);
  });

  it("declares every package its published code imports", () => {
    const undeclared = ["cli", "core", "input", "interface", "output"].flatMap(
      (name) =>
        findUndeclaredImports(
          path.join(packed.directory, "node_modules/@codometer", name),
        ),
    );

    expect(undeclared).toStrictEqual([]);
  });

  it("measures a project into a JSON report", async () => {
    expect.hasAssertions();

    const project = createTemporaryDirectory("codometer-packed-project");
    const output = path.join(project, "codometer-report.json");

    fs.mkdirSync(path.join(project, "src"));
    fs.writeFileSync(
      path.join(project, "src/app.ts"),
      "export const app = 1;\n",
    );
    fs.writeFileSync(
      path.join(project, "codometer.config.json"),
      JSON.stringify({ format: "json" }),
    );

    const result = await packed.run(project, [
      "measure",
      "--config",
      path.join(project, "codometer.config.json"),
      "--output-json",
      output,
    ]);

    expect(result.exitCode).toBe(0);
    expect(result.stderr).toContain("Finished the measurement run");

    const report = JSON.parse(
      fs.readFileSync(output, "utf8"),
    ) as CodometerReport;

    expect(report.targets.length).toBeGreaterThan(0);
    expect(report.targets[0]?.metrics.length).toBeGreaterThan(0);
  });

  it("measures Python by the script it ships, and names the option for a missing interpreter", async () => {
    expect.hasAssertions();

    const project = createTemporaryDirectory("codometer-packed-python");
    const configuration = path.join(project, "codometer.config.json");
    const measure = [
      "measure",
      "--config",
      "codometer.config.json",
      "--format",
      "json",
      "--output-json",
      "codometer-report.json",
    ];

    fs.writeFileSync(
      path.join(project, "app.py"),
      "class App:\n    pass  # nothing yet\n",
    );
    fs.writeFileSync(configuration, JSON.stringify({ format: "json" }));

    const working = await packed.run(project, measure);

    expect(working.exitCode).toBe(0);
    expect(
      (JSON.parse(working.stdout) as CodometerReport).targets
        .flatMap(({ metrics }) => metrics)
        .find((metric) => metric.path === "python.classes")?.value,
    ).toBe(1);

    fs.writeFileSync(
      configuration,
      JSON.stringify({ format: "json", python: { command: "no-such-python" } }),
    );

    const missing = await packed.run(project, measure);

    expect(missing.exitCode).toBe(1);
    expect(missing.stderr + missing.stdout).toMatch(
      /no-such-python.*set `python: \{ command \}`/su,
    );
  });

  it("measures Python from an install whose path a shell would expand", () => {
    const install = path.join(
      createTemporaryDirectory("codometer-packed-path"),
      'a $HOME "quoted" folder',
    );
    const project = createTemporaryDirectory("codometer-packed-elsewhere");
    fs.cpSync(packed.directory, install, {
      recursive: true,
      verbatimSymlinks: true,
    });
    fs.writeFileSync(path.join(project, "app.py"), "class App:\n    pass\n");
    fs.writeFileSync(
      path.join(project, "codometer.config.json"),
      JSON.stringify({ format: "json" }),
    );

    const cli = path.join(install, "node_modules/@codometer/cli");
    const { bin } = JSON.parse(
      fs.readFileSync(path.join(cli, "package.json"), "utf8"),
    ) as { bin: { codometer: string } };
    const output = execFileSync(
      process.execPath,
      [
        path.join(cli, bin.codometer),
        "measure",
        "--config",
        "codometer.config.json",
        "--format",
        "json",
      ],
      { cwd: project, encoding: "utf8" },
    );

    expect(
      (JSON.parse(output) as CodometerReport).targets
        .flatMap(({ metrics }) => metrics)
        .find((metric) => metric.path === "python.classes")?.value,
    ).toBe(1);
  }, 300_000);

  it("prints JSON alone on standard output while core and output log", async () => {
    expect.hasAssertions();

    const project = createTemporaryDirectory("codometer-packed-json");

    // `core` logs that it skipped this one.
    fs.writeFileSync(path.join(project, "broken.json"), "{");
    fs.writeFileSync(
      path.join(project, "codometer.config.json"),
      JSON.stringify({ format: "json" }),
    );

    const result = await packed.run(project, [
      "measure",
      "--config",
      "codometer.config.json",
      "--format",
      "json",
      "--output-json",
      path.join(project, "codometer-report.json"),
    ]);

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(result.stdout)).toHaveProperty("targets");
    expect(result.stderr).toContain("Skipped JSON analysis");
    // This one is logged by `output`.
    expect(result.stderr).toContain("Wrote the JSON report");
  });

  it("compares a workspace below its repository's root with origin's default branch, starting ./side to measure it", async () => {
    expect.hasAssertions();

    const root = createTemporaryDirectory("codometer-packed-compare");
    const project = path.join(root, "workspace");
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );
    const git = (...args: string[]): void => {
      execFileSync("git", ["-C", root, ...args], {
        env: environment,
        stdio: "pipe",
      });
    };

    fs.mkdirSync(project);
    git("init", "--initial-branch", "trunk");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.com");
    git("config", "commit.gpgsign", "false");
    fs.writeFileSync(
      path.join(project, "codometer.config.json"),
      JSON.stringify({
        changes: {
          projects: {
            configuration: "codometer.config.json",
            marker: "**/project.json",
          },
          types: [
            {
              emoji: "🧱",
              extent: "declaration",
              files: "**/*.module.ts",
              label: "module",
              name: { from: "declaration" },
              plural: "modules",
              selector: "ClassDeclaration",
            },
          ],
        },
        format: "markdown",
      }),
    );
    fs.writeFileSync(path.join(project, "project.json"), "{}");
    git("add", "--all");
    git("commit", "--message", "trunk");
    // As a clone has it, with a default branch that is not `main`.
    git("update-ref", "refs/remotes/origin/trunk", "HEAD");
    git(
      "symbolic-ref",
      "refs/remotes/origin/HEAD",
      "refs/remotes/origin/trunk",
    );
    fs.writeFileSync(
      path.join(project, "app.module.ts"),
      "export class AppModule {}\n",
    );

    const result = await packed.run(project, [
      "compare",
      "--config",
      "codometer.config.json",
    ]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("`AppModule`");
    expect(result.stdout).toContain("All metrics");
    expect(result.stdout).not.toContain("Problems");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { CodometerConfiguration } from "@codometer/interface";\nexport const configuration: Partial<CodometerConfiguration> = {};\n`,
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
