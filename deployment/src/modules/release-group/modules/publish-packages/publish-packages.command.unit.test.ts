import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import {
  buildProcessesTestingModule,
  nxCommandLine,
} from "@codebase/processes/testing";
import {
  createTemporaryDirectory,
  failed,
  succeeded,
  writeFileTree,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  scriptCommands,
  streamedLines,
  TEMPORARY_ROOT,
} from "../../../../../testing/mocks";
import { ReleaseGroupService } from "../../release-group.service";

import { PublishPackagesCommand } from "./publish-packages.command";
import { PublishPackagesService } from "./publish-packages.service";

import type {
  CommandCall,
  CommandEffect,
  ScriptedCommand,
} from "../../../../../testing/mocks";

const PUBLISH =
  "pnpm -r --filter ./projects/ic-suite/tool/cli --filter ./projects/ic-suite/tool/core publish --provenance --no-git-checks --tag latest --registry https://registry.npmjs.org --report-summary";

const MIRROR_REGISTRY = "https://npm.pkg.github.com";

/** The packages in the temporary workspace, by project. */
const PACKAGES: Readonly<Record<string, string>> = {
  cli: "1.0.0",
  core: "2.0.0",
};

describe(PublishPackagesCommand, () => {
  const moduleOptions = {
    mocks: [PublishPackagesService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  let home: string;
  let reportLines: string[];
  let runnerTemp: string;
  let workspace: string;

  /** Answers the release group and every mirror lookup as not yet mirrored. */
  const script = (): Record<string, ScriptedCommand> => ({
    "npm publish *": succeeded("+ published\n"),
    "npm view *": failed("E404"),
    [nxCommandLine("graph *")]: succeeded(),
    [nxCommandLine("show projects --projects projects/ic-suite/*/* --json")]:
      succeeded(JSON.stringify(Object.keys(PACKAGES))),
    "pnpm --dir *": succeeded(),
    "tar -xzf *": succeeded(),
  });

  /** Writes pnpm's summary, as a publish of the given specifiers would. */
  const summarizing = (published: Record<string, string>) => (): void => {
    writeFileTree(workspace, {
      "pnpm-publish-summary.json": JSON.stringify({
        publishedPackages: Object.entries(published).map(([name, version]) => ({
          integrity: `sha512-${name}`,
          name,
          version,
        })),
      }),
    });
  };

  /** Runs the command over the processes fake, scripted by answers. */
  const runCommand = async (
    answers: Record<string, ScriptedCommand>,
    effects: Readonly<Record<string, CommandEffect>> = {},
  ): Promise<CommandCall[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      PublishPackagesCommand,
      {
        providers: [
          PublishPackagesService,
          ReleaseGroupService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const calls = scriptCommands(fake, answers, {
      [nxCommandLine("graph *")]: (command): void => {
        fs.writeFileSync(
          String(command.at(-1)).replace("--file=", ""),
          JSON.stringify({
            graph: {
              nodes: Object.fromEntries(
                Object.keys(PACKAGES).map((project) => [
                  project,
                  { data: { root: `projects/ic-suite/tool/${project}` } },
                ]),
              ),
            },
          }),
        );
      },
      "tar -xzf *": (command): void => {
        const unpacked = String(command[4]);
        const project = path.basename(unpacked);
        writeFileTree(unpacked, {
          "package.json": JSON.stringify({
            name: `@tool/${project}`,
            publishConfig: { registry: "https://registry.npmjs.org/" },
            version: PACKAGES[project],
          }),
        });
      },
      ...effects,
    });
    const subject = await module.resolve(PublishPackagesCommand);

    await subject.run();

    return calls;
  };

  beforeEach(() => {
    process.exitCode = undefined;
    reportLines = [];
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    home = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    runnerTemp = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, {
      "nx.json": JSON.stringify({
        release: { projects: ["projects/ic-suite/*/*"] },
      }),
    });
    for (const [project, version] of Object.entries(PACKAGES)) {
      writeFileTree(workspace, {
        [`projects/ic-suite/tool/${project}/package.json`]: JSON.stringify({
          name: `@tool/${project}`,
          version,
        }),
      });
    }
    // The user config is written beneath HOME, so never the developer's own.
    vi.stubEnv("HOME", home);
    vi.stubEnv("GITHUB_PACKAGES_REGISTRY", undefined);
    vi.stubEnv("GITHUB_PACKAGES_TOKEN", "packages-token");
    vi.stubEnv("GITHUB_REPOSITORY_OWNER", "Owner");
    vi.stubEnv("NPM_REGISTRY", undefined);
    vi.stubEnv("NPM_TOKEN", "npm-token");
    vi.stubEnv("RUNNER_TEMP", runnerTemp);
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
    vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      PublishPackagesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PublishPackagesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PublishPackagesCommand, moduleOptions);
  });

  it("publishes to npm, records what pnpm published, then mirrors", async () => {
    expect.hasAssertions();

    const calls = await runCommand(script(), {
      [PUBLISH]: summarizing({ "@tool/cli": "1.0.0" }),
    });

    expect(streamedLines(calls)).toStrictEqual([PUBLISH]);
    expect(fs.readFileSync(path.join(home, ".npmrc"), "utf8")).toBe(
      `//${MIRROR_REGISTRY.replace("https://", "")}/:_authToken=packages-token\n//registry.npmjs.org/:_authToken=npm-token\n`,
    );
    expect(
      fs.readFileSync(path.join(runnerTemp, "newly-published.txt"), "utf8"),
    ).toBe("@tool/cli@1.0.0 sha512-@tool/cli\n");
    expect(
      fs.existsSync(path.join(workspace, "pnpm-publish-summary.json")),
    ).toBe(false);
    expect(
      JSON.parse(
        fs.readFileSync(
          path.join(runnerTemp, "github-packages/core/package.json"),
          "utf8",
        ),
      ),
    ).toStrictEqual({ name: "@owner/core", version: "2.0.0" });
    expect(calls.map(({ line }) => line)).toContain(
      `pnpm --dir projects/ic-suite/tool/cli pack --out ${path.join(runnerTemp, "github-packages/cli.tgz")}`,
    );
    expect(calls.map(({ line }) => line)).toContain(
      `npm publish ${path.join(runnerTemp, "github-packages/cli")} --ignore-scripts --registry ${MIRROR_REGISTRY}`,
    );
    expect(reportLines).toStrictEqual([
      "📦 Publishing the release group to npm",
      "🐙 Mirroring @tool/cli@1.0.0 to GitHub Packages as @owner/cli",
      "+ published",
      "🐙 Mirroring @tool/core@2.0.0 to GitHub Packages as @owner/core",
      "+ published",
    ]);
    expect(process.exitCode).toBe(0);
  });

  it("publishes and mirrors only what GitHub Packages lacks", async () => {
    expect.hasAssertions();

    const calls = await runCommand({
      ...script(),
      [`npm view @owner/cli@1.0.0 version --registry ${MIRROR_REGISTRY}`]:
        succeeded("1.0.0\n"),
    });

    expect(streamedLines(calls)).toStrictEqual([
      PUBLISH.replace(" --filter ./projects/ic-suite/tool/cli", ""),
    ]);
    expect(
      calls
        .map(({ line }) => line)
        .filter((line) => line.startsWith("npm publish")),
    ).toHaveLength(1);
    expect(reportLines).toContain(
      "🐙 @owner/cli@1.0.0 is already on GitHub Packages, so npm has it too",
    );
    expect(process.exitCode).toBe(0);
  });

  it("publishes nothing when GitHub Packages has every package", async () => {
    expect.hasAssertions();

    const calls = await runCommand({
      ...script(),
      "npm view *": succeeded("1.0.0\n"),
    });

    expect(
      calls.map(({ line }) => line).filter((line) => line.includes("publish")),
    ).toHaveLength(0);
    expect(
      fs.readFileSync(path.join(runnerTemp, "newly-published.txt"), "utf8"),
    ).toBe("");
    expect(process.exitCode).toBe(0);
  });

  it("records a partial publish and mirrors nothing when npm fails", async () => {
    expect.hasAssertions();

    const calls = await runCommand(
      { ...script(), [PUBLISH]: { status: 1 } },
      { [PUBLISH]: summarizing({ "@tool/core": "2.0.0" }) },
    );

    expect(
      fs.readFileSync(path.join(runnerTemp, "newly-published.txt"), "utf8"),
    ).toBe("@tool/core@2.0.0 sha512-@tool/core\n");
    expect(calls.some(({ line }) => line.startsWith("npm publish"))).toBe(
      false,
    );
    expect(process.exitCode).toBe(1);
  });

  it("publishes to the configured registries when rehearsing", async () => {
    expect.hasAssertions();

    vi.stubEnv("NPM_REGISTRY", "http://localhost:4873/");
    vi.stubEnv("GITHUB_PACKAGES_REGISTRY", "http://localhost:4873");
    const calls = await runCommand(script());

    expect(calls.map(({ line }) => line)).toContain(
      PUBLISH.replace(
        "https://registry.npmjs.org",
        "http://localhost:4873",
      ).replace(" --provenance", ""),
    );
    expect(fs.readFileSync(path.join(home, ".npmrc"), "utf8")).toBe(
      "//localhost:4873/:_authToken=packages-token\n//localhost:4873/:_authToken=npm-token\n",
    );
  });

  it("refuses a rehearsal whose package would still publish to npmjs.org", async () => {
    expect.hasAssertions();

    vi.stubEnv("NPM_REGISTRY", "http://localhost:4873");
    vi.stubEnv("GITHUB_PACKAGES_REGISTRY", "http://localhost:4873");
    writeFileTree(workspace, {
      "projects/ic-suite/tool/core/package.json": JSON.stringify({
        name: "@tool/core",
        publishConfig: { registry: "https://registry.npmjs.org/" },
        version: "2.0.0",
      }),
    });
    const calls = await runCommand(script());

    expect(reportLines).toStrictEqual([
      "❌ @tool/core publishes to https://registry.npmjs.org whatever NPM_REGISTRY says; strip its publishConfig.registry to rehearse",
    ]);
    expect(streamedLines(calls)).toHaveLength(0);
    expect(fs.existsSync(path.join(home, ".npmrc"))).toBe(false);
    expect(process.exitCode).toBe(1);
  });

  it("refuses a rehearsal whose mirror would still go to GitHub Packages", async () => {
    expect.hasAssertions();

    vi.stubEnv("NPM_REGISTRY", "http://localhost:4873");
    const calls = await runCommand(script());

    expect(reportLines).toStrictEqual([
      "❌ Rehearsing against NPM_REGISTRY needs GITHUB_PACKAGES_REGISTRY pointed off GitHub too",
    ]);
    expect(streamedLines(calls)).toHaveLength(0);
    expect(process.exitCode).toBe(1);
  });

  it("drops a trailing slash from the mirror registry", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_PACKAGES_REGISTRY", `${MIRROR_REGISTRY}/`);
    const calls = await runCommand(script());

    expect(calls.map(({ line }) => line)).toContain(
      `npm view @owner/cli@1.0.0 version --registry ${MIRROR_REGISTRY}`,
    );
  });

  it("records nothing when pnpm's summary lists no packages", async () => {
    expect.hasAssertions();

    await runCommand(script(), {
      [PUBLISH]: (): void => {
        writeFileTree(workspace, { "pnpm-publish-summary.json": "{}" });
      },
    });

    expect(
      fs.readFileSync(path.join(runnerTemp, "newly-published.txt"), "utf8"),
    ).toBe("");
    expect(process.exitCode).toBe(0);
  });

  it("mirrors every package and fails when any mirror failed", async () => {
    expect.hasAssertions();

    await runCommand({
      ...script(),
      "pnpm --dir projects/ic-suite/tool/cli *": failed("pack failed\n"),
      "tar -xzf *": [failed("tar failed\n")],
    });

    expect(reportLines).toStrictEqual([
      "📦 Publishing the release group to npm",
      "❌ @owner/cli: pack failed",
      "❌ @owner/core: tar failed",
    ]);
    expect(process.exitCode).toBe(1);
  });

  it("fails when a mirror cannot be published", async () => {
    expect.hasAssertions();

    await runCommand({
      ...script(),
      "npm publish *": failed("E403 forbidden\n"),
    });

    expect(reportLines).toContain("E403 forbidden");
    expect(process.exitCode).toBe(1);
  });

  it("fails, naming the variable, before publishing anything", async () => {
    expect.hasAssertions();

    vi.stubEnv("NPM_TOKEN", "");
    const calls = await runCommand({});

    expect(reportLines).toStrictEqual(["❌ NPM_TOKEN is unset"]);
    expect(calls).toHaveLength(0);
    expect(fs.existsSync(path.join(home, ".npmrc"))).toBe(false);
    expect(process.exitCode).toBe(1);
  });
});
