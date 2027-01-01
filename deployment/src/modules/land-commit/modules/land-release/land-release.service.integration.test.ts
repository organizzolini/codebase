import fs from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService, NxService } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TEMPORARY_ROOT } from "../../../../../testing/mocks";
import { MainTipService } from "../../../main-tip/main-tip.service";
import { ReleaseGroupService } from "../../../release-group/release-group.service";
import { RELEASE_CONFIGURATION_PATH } from "../../../tag-codebase/modules/semantic-release/semantic-release.constants";
import { SemanticReleaseService } from "../../../tag-codebase/modules/semantic-release/semantic-release.service";
import { CHANGELOG_TITLE } from "../../../tag-codebase/tag-codebase.constants";
import { TagCodebaseService } from "../../../tag-codebase/tag-codebase.service";

import { PENDING_REFERENCE } from "./land-release.constants";
import { LandReleaseService } from "./land-release.service";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

const QUEUED_GROUP = "refs/heads/gh-readonly-queue/main/pr-1-abc";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../../..");

/** Lists the newer releases a file counts, and finds no GitHub release. */
const GH = `#!/bin/sh
echo "$*" >> "$GH_LOG"
case "$*" in
  *actions/workflows*) cat "$GH_NEWER" ;;
  *releases/tags*) exit 1 ;;
esac
`;

/** Room for three whole releases on a busy machine. */
const RELEASES_TIMEOUT_MILLISECONDS = 30_000;

describe(
  "releases while merges keep landing",
  { timeout: RELEASES_TIMEOUT_MILLISECONDS },
  () => {
    const execution = new ExecutionService();
    let author: string;
    let github: string;
    let remote: string;

    const git = (cwd: string, ...args: string[]): string =>
      execution.executeOrThrow(["git", ...args], { cwd }).stdout.trim();

    const identify = (cwd: string): void => {
      git(cwd, "config", "user.name", "Release");
      git(cwd, "config", "user.email", "release@example.com");
      git(cwd, "config", "commit.gpgsign", "false");
    };

    /** Merges a change into `main`, as the merge queue does. */
    const merge = (message: string, files: Record<string, string>): string => {
      git(author, "pull", "--quiet", "--rebase", "origin", "main");
      writeFileTree(author, files);
      git(author, "add", "--all");
      git(author, "commit", "--quiet", "--message", message);
      git(author, "push", "--quiet", "origin", "main");

      return git(author, "rev-parse", "HEAD");
    };

    /** Checks a merged commit out in a workspace of its own. */
    const startJob = async (
      merged: string,
    ): Promise<{ land: LandReleaseService; tag: TagCodebaseService }> => {
      const workspace = createTemporaryDirectory("job", TEMPORARY_ROOT);

      git(workspace, "clone", "--quiet", remote, ".");
      git(workspace, "checkout", "--quiet", "-B", "main", merged);
      identify(workspace);
      vi.spyOn(process, "cwd").mockReturnValue(workspace);
      vi.stubEnv("GITHUB_SHA", merged);

      const { module } = await buildTestingModule(TagCodebaseService, {
        providers: [
          ExecutionService,
          LandReleaseService,
          MainTipService,
          NxService,
          ReleaseGroupService,
          SemanticReleaseService,
          { provide: ConfigService, useValue: new ConfigService() },
        ],
      });
      const service = module.get(ExecutionService);
      const execute = service.execute.bind(service);

      // Every command runs in the job's own workspace, as it does in CI.
      vi.spyOn(service, "execute").mockImplementation((command, options) =>
        execute(command, { cwd: workspace, ...options }),
      );

      return {
        land: module.get(LandReleaseService),
        tag: module.get(TagCodebaseService),
      };
    };

    const setWaitingReleases = (count: number): void => {
      fs.writeFileSync(path.join(github, "newer"), `${String(count)}\n`);
    };

    const subjects = (reference: string): string[] =>
      git(remote, "log", "--reverse", "--format=%s", reference).split("\n");

    beforeEach(() => {
      remote = createTemporaryDirectory("remote", TEMPORARY_ROOT);
      author = createTemporaryDirectory("author", TEMPORARY_ROOT);
      github = createTemporaryDirectory("github", TEMPORARY_ROOT);
      writeFileTree(github, { gh: GH });
      fs.chmodSync(path.join(github, "gh"), 0o755);
      setWaitingReleases(0);
      vi.stubEnv("PATH", `${github}:${process.env["PATH"] ?? ""}`);
      vi.stubEnv("GH_LOG", path.join(github, "log"));
      vi.stubEnv("GH_NEWER", path.join(github, "newer"));
      vi.stubEnv("GITHUB_ACTIONS", "true");
      vi.stubEnv("GITHUB_EVENT_NAME", "push");
      vi.stubEnv("GITHUB_REF", "refs/heads/main");
      vi.stubEnv("GITHUB_REPOSITORY", "owner/codebase");
      vi.stubEnv("GITHUB_RUN_NUMBER", "7");
      vi.stubEnv("RUNNER_TEMP", github);
      vi.spyOn(console, "error").mockReturnValue(undefined);
      vi.spyOn(console, "info").mockReturnValue(undefined);
      git(remote, "init", "--quiet", "--bare", "--initial-branch=main");
      git(author, "init", "--quiet", "--initial-branch=main");
      identify(author);
      git(author, "remote", "add", "origin", remote);
      writeFileTree(author, {
        "CHANGELOG.md": `${CHANGELOG_TITLE}\n\n## 1.0.0\n\n* the start\n`,
        "package.json": `{\n  "name": "codebase",\n  "version": "1.0.0"\n}\n`,
        [RELEASE_CONFIGURATION_PATH]: fs.readFileSync(
          path.join(WORKSPACE_ROOT, RELEASE_CONFIGURATION_PATH),
          "utf8",
        ),
      });
      git(author, "add", "--all");
      git(author, "commit", "--quiet", "--message", "chore: start");
      git(author, "tag", "v1.0.0");
      git(author, "push", "--quiet", "origin", "main", "v1.0.0");
    });

    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("tags the merged commit and lands the release commit after a newer merge", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });
      const job = await startJob(first);

      job.land.carryEarlierReleases();
      merge("docs(lexico): 📝 describe it", { "page.md": "1" });

      await expect(job.tag.run()).resolves.toBe(0);

      expect(git(remote, "rev-parse", "v1.1.0")).toBe(first);
      expect(subjects("main")).toStrictEqual([
        "chore: start",
        "feat(lexico): ✨ add a page",
        "docs(lexico): 📝 describe it",
        "chore(release): 🔖 tag codebase 1.1.0",
      ]);
      expect(git(remote, "show", "main:package.json")).toContain(
        '"version": "1.1.0"',
      );
      expect(git(remote, "show", "main:CHANGELOG.md")).toMatch(
        /^# Changelog\n\nAll [^\n]+\n\n## \[1\.1\.0\][\s\S]+add a page[\s\S]+\n\n## 1\.0\.0\n\n\* the start$/v,
      );
      expect(git(remote, "for-each-ref", PENDING_REFERENCE)).toBe("");
      expect(fs.readFileSync(path.join(github, "log"), "utf8")).toContain(
        "--raw-field tag_name=v1.1.0 --raw-field name=v1.1.0 --raw-field body=## [1.1.0]",
      );
    });

    it("hands its commit to the next release while the merge queue is busy", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });
      const second = merge("fix(lexico): 🐛 mend the page", {
        "page.txt": "2",
      });

      git(remote, "update-ref", QUEUED_GROUP, second);
      setWaitingReleases(1);

      const firstJob = await startJob(first);

      firstJob.land.carryEarlierReleases();
      await firstJob.tag.run();

      await expect(firstJob.land.run()).resolves.toBe(0);

      expect(setTimeout).not.toHaveBeenCalled();
      expect(subjects("main")).toHaveLength(3);

      const secondJob = await startJob(second);

      secondJob.land.carryEarlierReleases();
      await secondJob.tag.run();

      expect(git(remote, "rev-parse", "v1.1.1")).toBe(second);
      expect(subjects("main")).toHaveLength(3);

      git(remote, "update-ref", "-d", QUEUED_GROUP);
      setWaitingReleases(0);

      await expect(secondJob.land.run()).resolves.toBe(0);

      expect(subjects("main").slice(3)).toStrictEqual([
        "chore(release): 🔖 tag codebase 1.1.0",
        "chore(release): 🔖 tag codebase 1.1.1",
      ]);
      expect(git(remote, "show", "main:CHANGELOG.md")).toMatch(
        /## \[1\.1\.1\][\s\S]+## \[1\.1\.0\][\s\S]+## 1\.0\.0/v,
      );
    });

    it("carries on from a release that landed after this merge", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });
      const second = merge("fix(lexico): 🐛 mend the page", {
        "page.txt": "2",
      });
      const firstJob = await startJob(first);

      firstJob.land.carryEarlierReleases();
      await firstJob.tag.run();

      const secondJob = await startJob(second);

      secondJob.land.tryToLand();
      secondJob.land.carryEarlierReleases();
      await secondJob.tag.run();

      expect(subjects("main").slice(3)).toStrictEqual([
        "chore(release): 🔖 tag codebase 1.1.0",
        "chore(release): 🔖 tag codebase 1.1.1",
      ]);
    });

    it("leaves out releases that landed, on a main that changed beside them", async () => {
      const merged = [1, 2, 3].map((page) =>
        merge("fix(lexico): 🐛 mend the page", { "page.txt": String(page) }),
      );
      const [first = "", second = "", third = ""] = merged;

      merge("docs(lexico): 📝 license it", {
        "package.json": `{\n  "license": "MIT",\n  "name": "codebase",\n  "version": "1.0.0"\n}\n`,
      });

      for (const commit of [first, second]) {
        const job = await startJob(commit);

        job.land.carryEarlierReleases();
        await job.tag.run();
      }

      const job = await startJob(third);

      job.land.carryEarlierReleases();
      await job.tag.run();

      expect(subjects("main").slice(4)).toStrictEqual([
        "docs(lexico): 📝 license it",
        "chore(release): 🔖 tag codebase 1.0.1",
        "chore(release): 🔖 tag codebase 1.0.2",
        "chore(release): 🔖 tag codebase 1.0.3",
      ]);
    });

    it("makes no second release when it is run again", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });

      for (const _attempt of [1, 2]) {
        const job = await startJob(first);

        job.land.carryEarlierReleases();
        await job.tag.run();
      }

      expect(subjects("main")).toHaveLength(3);
      expect(git(remote, "tag", "--list")).toBe("v1.0.0\nv1.1.0");
    });

    it("refuses to release a merge again after a later one was released", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });
      const second = merge("fix(lexico): 🐛 mend the page", {
        "page.txt": "2",
      });
      const job = await startJob(second);

      job.land.carryEarlierReleases();
      await job.tag.run();

      const again = await startJob(first);

      expect(() => {
        again.land.carryEarlierReleases();
      }).toThrow(`❌ ${second} was released already and holds ${first}`);
    });

    it("names the files in conflict, and leaves main alone", async () => {
      const first = merge("feat(lexico): ✨ add a page", { "page.txt": "1" });
      const job = await startJob(first);

      job.land.carryEarlierReleases();
      merge("docs(lexico): 📝 rewrite the changelog", {
        "CHANGELOG.md": "mine\n",
      });

      await expect(job.tag.run()).resolves.toBe(0);
      await expect(job.land.run()).rejects.toThrow(
        "❌ The release commits do not apply to main: CHANGELOG.md",
      );

      expect(console.error).toHaveBeenCalledWith(
        "❌ The release commits do not apply to main: CHANGELOG.md",
      );
      expect(subjects("main")).toHaveLength(3);
      expect(git(remote, "for-each-ref", PENDING_REFERENCE)).not.toBe("");
    });
  },
);
