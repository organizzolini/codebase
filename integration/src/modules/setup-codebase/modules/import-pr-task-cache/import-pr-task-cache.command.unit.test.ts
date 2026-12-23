import fs from "node:fs";
import path from "node:path";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { createProcessesFake } from "@codebase/processes/testing";
import { failed, succeeded, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createTaskDatabaseWorkspace,
  readCachedHashes,
  scriptLines,
  writeTaskDatabase,
} from "../../../../../testing/mocks";
import { TaskDatabaseService } from "../../../task-database/task-database.service";

import { ImportPrTaskCacheCommand } from "./import-pr-task-cache.command";
import { ImportPrTaskCacheService } from "./import-pr-task-cache.service";

import type { TaskDatabaseWorkspace } from "../../../../../testing/mocks";
import type {
  ExecutionOptions,
  ExecutionResult,
  ExecutionService,
} from "@codebase/processes";

const REPOSITORY = "owner/codebase";
const MERGE_GROUP_REF =
  "refs/heads/gh-readonly-queue/main/pr-42-0123456789abcdef0123456789abcdef01234567";
const PULL_REQUEST = `gh api repos/${REPOSITORY}/pulls/42 --jq [.head.sha, (.head.repo.full_name // "none"), .base.repo.full_name] | join(" ")`;
const REPOSITORY_ID = `gh api repos/${REPOSITORY} --jq .id`;
const ARTIFACT_NAME = "nx-cache-lint-sha1";
const ARTIFACTS = `gh api repos/${REPOSITORY}/actions/artifacts?name=${ARTIFACT_NAME}&per_page=10 --jq [.artifacts[] | select(.expired == false and .workflow_run.head_sha == "sha1" and .workflow_run.head_repository_id == 1234)] | .[0].id // empty`;
const DOWNLOAD = `gh api repos/${REPOSITORY}/actions/artifacts/77/zip`;

/** The answers of a pull request from this repository whose artifact exists. */
const sameRepository = (): Record<string, Partial<ExecutionResult>> => ({
  [ARTIFACTS]: succeeded("77\n"),
  [DOWNLOAD]: succeeded(),
  [PULL_REQUEST]: succeeded(`sha1 ${REPOSITORY} ${REPOSITORY}\n`),
  [REPOSITORY_ID]: succeeded("1234\n"),
});

type ProcessesFake = ReturnType<typeof createProcessesFake>;

describe(ImportPrTaskCacheCommand, () => {
  const moduleOptions = { mocks: [ImportPrTaskCacheService] };
  let workspace: TaskDatabaseWorkspace;
  let printed: string[];
  let runnerTemporary: string;

  /** Runs the command over the real services and the scripted processes fake. */
  const runCommand = async (fake: ProcessesFake): Promise<void> => {
    const { module } = await buildTestingModule(ImportPrTaskCacheCommand, {
      providers: [
        ImportPrTaskCacheService,
        TaskDatabaseService,
        { provide: ConfigService, useValue: new ConfigService() },
        ...fake.providers,
      ],
    });

    const subject = await module.resolve(ImportPrTaskCacheCommand);

    await subject.run();
  };

  /** Makes `tar` lay out the cache, or answer as given. */
  const unpacking = (
    fake: ProcessesFake,
    hashes: string[],
  ): Map<string, ExecutionOptions> => {
    const execution: ExecutionService = fake.execution;
    const execute = execution.execute.bind(execution);
    const options = new Map<string, ExecutionOptions>();

    vi.spyOn(execution, "execute").mockImplementation((command, runOptions) => {
      options.set(execution.commandLine(command), runOptions ?? {});

      const answered = execute(command, runOptions);

      if (command[0] !== "tar") {
        return answered;
      }

      const destination = command.at(-1) ?? "";

      writeTaskDatabase(
        path.join(destination, "workspace-data", "theirs-v3.db"),
        hashes,
      );
      for (const hash of hashes) {
        writeFileTree(destination, {
          [`cache/${hash}`]: `output of ${hash}`,
        });
      }

      return answered;
    });

    return options;
  };

  /** Makes every run of one program fail. */
  const failing = (fake: ProcessesFake, program: string): void => {
    const execution: ExecutionService = fake.execution;
    const execute = execution.execute.bind(execution);

    vi.spyOn(execution, "execute").mockImplementation((command, options) => ({
      ...execute(command, options),
      ...(command[0] === program ? failed("HTTP 500") : {}),
    }));
  };

  /** A processes fake scripted with the given answers. */
  const scripted = (
    script: Record<string, Partial<ExecutionResult>> = sameRepository(),
  ): ProcessesFake => {
    const fake = createProcessesFake();

    scriptLines(fake, script);

    return fake;
  };

  beforeEach(() => {
    workspace = createTaskDatabaseWorkspace();
    const root = path.dirname(workspace.directory);

    runnerTemporary = path.join(root, "runner-temporary");
    fs.mkdirSync(runnerTemporary);
    vi.stubEnv("NX_WORKSPACE_DATA_DIRECTORY", workspace.directory);
    vi.stubEnv("NX_CACHE_DIRECTORY", path.join(root, "cache"));
    vi.stubEnv("RUNNER_TEMP", runnerTemporary);
    vi.stubEnv("GITHUB_REF", MERGE_GROUP_REF);
    vi.stubEnv("GITHUB_REPOSITORY", REPOSITORY);
    vi.stubEnv("NX_CACHE_SCOPE", "lint");
    printed = [];
    vi.spyOn(console, "info").mockImplementation((line: string) => {
      printed.push(line);
    });
  });

  afterEach(() => {
    workspace.cleanup();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ImportPrTaskCacheCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ImportPrTaskCacheCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ImportPrTaskCacheCommand, moduleOptions);
  });

  it("downloads the pull request's artifact and merges it into this cache", async () => {
    expect.hasAssertions();

    writeTaskDatabase(path.join(workspace.directory, "runner1-v3.db"), [
      "ours",
    ]);
    const fake = scripted();

    unpacking(fake, ["theirs"]);

    await runCommand(fake);

    expect(
      readCachedHashes(path.join(workspace.directory, "runner1-v3.db")),
    ).toStrictEqual(["ours", "theirs"]);
    expect(printed).toStrictEqual([
      "📥 Importing nx-cache-lint-sha1 from pull request #42",
      "🧩 Merged 1 task results into the Nx cache (1 before)",
    ]);
  });

  it("unpacks the tar the pull request's run uploaded, which keeps empty folders", async () => {
    expect.hasAssertions();

    const fake = scripted();

    unpacking(fake, []);

    await runCommand(fake);

    expect(fake.commands).toContainEqual(
      expect.stringMatching(/^tar -xf .*\/nx-cache\.tar -C .*$/v),
    );
  });

  it("asks only for an unexpired artifact of this repository's run of the head commit", async () => {
    expect.hasAssertions();

    const fake = scripted();

    unpacking(fake, []);

    await runCommand(fake);

    expect(fake.commands).toContain(ARTIFACTS);
  });

  it("works in a directory under RUNNER_TEMP and removes it afterwards", async () => {
    expect.hasAssertions();

    const fake = scripted();
    const options = unpacking(fake, []);

    await runCommand(fake);

    const unzip = fake.commands.find((line) => line.startsWith("unzip "));
    const download = options.get(DOWNLOAD)?.output;

    expect(unzip?.split(" ").at(-1)?.startsWith(runnerTemporary)).toBe(true);
    expect(download).toStrictEqual({
      file: expect.stringMatching(/cache\.zip$/v) as string,
    });
    expect(
      typeof download === "object" && download.file.startsWith(runnerTemporary),
    ).toBe(true);
    expect(options.get(ARTIFACTS)).toStrictEqual({});
    expect(fs.readdirSync(runnerTemporary)).toStrictEqual([]);
  });

  it("says so and asks nothing outside a merge group", async () => {
    expect.hasAssertions();

    vi.stubEnv("GITHUB_REF", "refs/heads/main");
    const fake = scripted({});

    await runCommand(fake);

    expect(fake.commands).toStrictEqual([]);
    expect(printed).toStrictEqual(["📥 Not a merge group; nothing to import"]);
  });

  it("does not import a fork's artifact", async () => {
    expect.hasAssertions();

    const fake = scripted({
      ...sameRepository(),
      [PULL_REQUEST]: succeeded(`sha1 stranger/codebase ${REPOSITORY}\n`),
    });

    await runCommand(fake);

    expect(fake.commands).toStrictEqual([PULL_REQUEST]);
    expect(printed).toStrictEqual([
      `📥 Pull request #42 comes from stranger/codebase, not ${REPOSITORY}; not importing`,
    ]);
  });

  it("does not import when the head repository was deleted", async () => {
    expect.hasAssertions();

    const fake = scripted({
      ...sameRepository(),
      [PULL_REQUEST]: succeeded(`sha1 none ${REPOSITORY}\n`),
    });

    await runCommand(fake);

    expect(printed).toStrictEqual([
      `📥 Pull request #42 comes from none, not ${REPOSITORY}; not importing`,
    ]);
  });

  it("runs cold when no artifact matches", async () => {
    expect.hasAssertions();

    const fake = scripted({
      ...sameRepository(),
      [ARTIFACTS]: succeeded("\n"),
    });

    await runCommand(fake);

    expect(fake.commands.some((line) => line.endsWith("/zip"))).toBe(false);
    expect(printed).toStrictEqual([
      "📥 No nx-cache-lint-sha1 artifact from this repository; running cold",
    ]);
  });

  it.each([
    ["reading the pull request", PULL_REQUEST],
    ["reading the repository id", REPOSITORY_ID],
    ["listing the artifacts", ARTIFACTS],
    ["downloading the artifact", DOWNLOAD],
    ["unzipping the artifact", "unzip"],
    ["unpacking the cache", "tar"],
  ])("warns and runs cold when %s fails", async (_step, line) => {
    expect.hasAssertions();

    writeTaskDatabase(path.join(workspace.directory, "runner1-v3.db"), [
      "ours",
    ]);
    const fake = scripted({
      ...sameRepository(),
      ...(line === "unzip" || line === "tar"
        ? {}
        : { [line]: failed("HTTP 500") }),
    });

    failing(fake, line);

    await runCommand(fake);

    expect(
      readCachedHashes(path.join(workspace.directory, "runner1-v3.db")),
    ).toStrictEqual(["ours"]);
    expect(printed.at(-1)).toBe(
      "::warning::Could not import the pull request's Nx cache (HTTP 500); running cold",
    );
    expect(fs.readdirSync(runnerTemporary)).toStrictEqual([]);
  });

  it.each(["GITHUB_REPOSITORY", "NX_CACHE_SCOPE"])(
    "warns and runs cold when %s is unset",
    async (name) => {
      expect.hasAssertions();

      vi.stubEnv(name, "");
      const fake = scripted();

      await runCommand(fake);

      expect(printed.at(-1)).toBe(
        `::warning::Could not import the pull request's Nx cache (${name} is unset); running cold`,
      );
    },
  );

  it("puts a multi-line reason on the warning's one line", async () => {
    expect.hasAssertions();

    const fake = scripted({
      ...sameRepository(),
      [PULL_REQUEST]: failed("gh: Not Found\n  (HTTP 404)\n"),
    });

    await runCommand(fake);

    expect(printed).toStrictEqual([
      "::warning::Could not import the pull request's Nx cache (gh: Not Found (HTTP 404)); running cold",
    ]);
  });

  it("passes on the merge's own warning when the artifact holds no cache", async () => {
    expect.hasAssertions();

    const fake = scripted();

    await runCommand(fake);

    expect(printed).toHaveLength(2);
    expect(printed[1]).toMatch(
      /^::warning::Not merging the Nx cache from .*: it has no cache directory$/v,
    );
  });
});
