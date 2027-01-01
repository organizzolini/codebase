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

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";
import { LandReleaseService } from "../land-commit/modules/land-release/land-release.service";
import { ReleaseGroupService } from "../release-group/release-group.service";
import { TagPackagesService } from "../tag-packages/tag-packages.service";

import { ImageBuildFilesService } from "./modules/image-build-files/image-build-files.service";
import { VersionPackagesCommand } from "./version-packages.command";
import { VersionPackagesService } from "./version-packages.service";

import type {
  CommandCall,
  CommandEffect,
  ScriptedCommand,
} from "../../../testing/mocks";

const SET_URL =
  "git remote set-url origin https://x-access-token:secret@github.com/owner/codebase.git";

const NX_RELEASE = "env NX_DAEMON=false pnpm exec nx release --skip-publish";

const NXIGNORE = "node_modules\n";

const ROOT = "projects/ic-suite/tool/bumped";

describe(VersionPackagesCommand, () => {
  const moduleOptions = {
    mocks: [VersionPackagesService],
    providers: [ExecutionService],
  };
  const originalExitCode = process.exitCode;
  const landRelease = {
    carryEarlierReleases: vi.fn<() => void>(),
    tryToLand: vi.fn<() => void>(),
  };
  let reportLines: string[];
  let workspace: string;

  /** Answers the remote, and one package's tagging. */
  const script: Record<string, ScriptedCommand> = {
    "git rev-parse --quiet --verify refs/tags/bumped@1.0.0": failed(),
    "git tag --list bumped@*": succeeded("bumped@0.9.0\n"),
    [nxCommandLine("graph *")]: succeeded(),
    [nxCommandLine("show projects --projects projects/ic-suite/*/* --json")]:
      succeeded('["bumped"]'),
    [SET_URL]: succeeded(),
  };

  /** Runs the command over the processes fake, scripted by answers. */
  const runCommand = async (
    answers: Record<string, ScriptedCommand>,
    effects: Readonly<Record<string, CommandEffect>> = {},
  ): Promise<CommandCall[]> => {
    const { fake, module } = await buildProcessesTestingModule(
      VersionPackagesCommand,
      {
        providers: [
          ImageBuildFilesService,
          { provide: LandReleaseService, useValue: landRelease },
          ReleaseGroupService,
          TagPackagesService,
          VersionPackagesService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      },
    );
    const calls = scriptCommands(fake, answers, {
      [nxCommandLine("graph *")]: (command): void => {
        fs.writeFileSync(
          String(command.at(-1)).replace("--file=", ""),
          JSON.stringify({
            graph: { nodes: { bumped: { data: { root: ROOT } } } },
          }),
        );
      },
      ...effects,
    });

    const subject = await module.resolve(VersionPackagesCommand);

    await subject.run();

    return calls;
  };

  beforeEach(() => {
    process.exitCode = undefined;
    reportLines = [];
    workspace = createTemporaryDirectory("workspace", TEMPORARY_ROOT);
    vi.spyOn(process, "cwd").mockReturnValue(workspace);
    writeFileTree(workspace, {
      "nx.json": JSON.stringify({
        release: { projects: ["projects/ic-suite/*/*"] },
      }),
    });
    writeFileTree(workspace, {
      [`${ROOT}/package.json`]: JSON.stringify({
        name: "@tool/bumped",
        version: "1.0.0",
      }),
    });
    writeFileTree(workspace, { ".nxignore": NXIGNORE });
    landRelease.carryEarlierReleases.mockReset();
    landRelease.tryToLand.mockReset();
    vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
    vi.stubEnv("GITHUB_SHA", "merged");
    vi.stubEnv("GITHUB_TOKEN", "secret");
    vi.stubEnv("PUSH_RETRY_DELAY", "0");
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
      VersionPackagesCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(VersionPackagesCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(VersionPackagesCommand, moduleOptions);
  });

  it("brings in earlier releases before it pushes a tag or versions", async () => {
    expect.hasAssertions();

    landRelease.carryEarlierReleases.mockImplementation(() => {
      throw new Error("❌ The release commits do not apply");
    });
    const calls = await runCommand(script);

    expect(landRelease.tryToLand).toHaveBeenCalledExactlyOnceWith();
    expect(calls.map(({ line }) => line)).toStrictEqual([SET_URL]);
    expect(process.exitCode).toBe(1);
  });

  it("points the remote at the token, pushes missing tags, then versions", async () => {
    expect.hasAssertions();

    const calls = await runCommand({
      ...script,
      [NX_RELEASE]: { status: 3 },
    });

    expect(calls[0]?.line).toBe(SET_URL);
    expect(
      calls
        .map(({ line }) => line)
        .filter(
          (line) =>
            line.startsWith("git push") ||
            line.startsWith("env NX_DAEMON=false pnpm exec nx release"),
        ),
    ).toStrictEqual(["git push origin refs/tags/bumped@1.0.0", NX_RELEASE]);
    expect(process.exitCode).toBe(3);
  });

  it("ignores the configuration project for the release, then restores .nxignore", async () => {
    expect.hasAssertions();

    let duringRelease = "";
    await runCommand(
      { ...script, [NX_RELEASE]: { status: 2 } },
      {
        [NX_RELEASE]: (): void => {
          duringRelease = fs.readFileSync(
            path.join(workspace, ".nxignore"),
            "utf8",
          );
        },
      },
    );

    expect(duringRelease).toBe(
      `${NXIGNORE}\n# Added by the deployment version-packages command for the release only.\nconfiguration/\n`,
    );
    expect(fs.readFileSync(path.join(workspace, ".nxignore"), "utf8")).toBe(
      NXIGNORE,
    );
    expect(process.exitCode).toBe(2);
  });

  it("does not version when the missing tags cannot be pushed", async () => {
    expect.hasAssertions();

    const calls = await runCommand({
      ...script,
      "git push origin refs/tags/bumped@1.0.0": { status: 1 },
    });

    expect(calls.map(({ line }) => line)).not.toContain(NX_RELEASE);
    expect(process.exitCode).toBe(1);
  });

  it("fails, naming the variable, when the token is unset", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_TOKEN", "");
    const calls = await runCommand({});

    expect(reportLines).toStrictEqual(["❌ GITHUB_TOKEN is unset"]);
    expect(calls).toHaveLength(0);
    expect(process.exitCode).toBe(1);
  });

  it("fails, naming the variable, when the repository is unset", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_REPOSITORY", undefined);
    await runCommand({});

    expect(reportLines).toStrictEqual(["❌ GITHUB_REPOSITORY is unset"]);
    expect(process.exitCode).toBe(1);
  });

  it("fails without printing the token when the remote cannot be set", async () => {
    expect.hasAssertions();

    await runCommand({ [SET_URL]: failed("no such remote", 2) });

    expect(reportLines).toStrictEqual([
      "❌ git remote set-url origin exited 2: no such remote",
    ]);
    expect(process.exitCode).toBe(1);
  });
});
