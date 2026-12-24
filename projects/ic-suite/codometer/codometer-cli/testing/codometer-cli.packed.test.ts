import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { usePackedSandbox } from "@codebase/testing/end-to-end";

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

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("codometer", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("measure");
    expect(result.stdout).toContain("compare");
    expect(result.stdout).toContain("configuration");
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

  it("compares a branch with its base", async () => {
    expect.hasAssertions();

    const project = createTemporaryDirectory("codometer-packed-compare");
    const environment = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")),
    );
    const git = (...args: string[]): void => {
      execFileSync("git", ["-C", project, ...args], {
        env: environment,
        stdio: "pipe",
      });
    };

    git("init", "--initial-branch", "main");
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
    git("add", "--all");
    git("commit", "--message", "main");
    fs.writeFileSync(
      path.join(project, "app.module.ts"),
      "export class AppModule {}\n",
    );

    const result = await packed.run(project, [
      "compare",
      "--base",
      "main",
      "--config",
      "codometer.config.json",
    ]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("`AppModule`");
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
