import fs from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { ConfigService } from "@nestjs/config";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { createTemporaryDirectory, failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands, TEMPORARY_ROOT } from "../../../testing/mocks";

import { MainTipService } from "./main-tip.service";

import type { ProcessesFake, ScriptedCommand } from "../../../testing/mocks";

vi.mock("node:timers/promises", () => ({
  setTimeout: vi.fn<() => Promise<void>>(),
}));

const FETCH = "git fetch --quiet origin main";
const TIP = "git rev-parse FETCH_HEAD";
const QUEUE = "git ls-remote origin refs/heads/gh-readonly-queue/main/*";
const QUEUED = succeeded(
  "fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-dd4627d\n",
);

describe(MainTipService, () => {
  let reportLines: string[];

  /** Builds the service over the processes fake, answering from the script. */
  const createService = async (
    script: Record<string, ScriptedCommand>,
  ): Promise<{ fake: ProcessesFake; service: MainTipService }> => {
    const { fake, module } = await buildProcessesTestingModule(MainTipService, {
      providers: [{ provide: ConfigService, useValue: new ConfigService() }],
    });

    scriptCommands(fake, script);

    return { fake, service: await module.resolve(MainTipService) };
  };

  beforeEach(() => {
    reportLines = [];
    vi.spyOn(console, "info").mockImplementation((line: unknown): void => {
      reportLines.push(String(line));
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MainTipService, {
      mocks: [ExecutionService],
      providers: [{ provide: ConfigService, useValue: new ConfigService() }],
    });

    expect(instance).toBeInstanceOf(MainTipService);
  });

  describe("hasMovedFrom", () => {
    it("reports main unmoved while the fetched tip is the base", async () => {
      expect.hasAssertions();

      const { fake, service: subject } = await createService({
        [FETCH]: succeeded(),
        [TIP]: succeeded("base\n"),
      });

      expect(subject.hasMovedFrom("base")).toBe(false);
      expect(fake.commands).toStrictEqual([FETCH, TIP]);
    });

    it("reports main moved once the fetched tip differs", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [TIP]: succeeded("newer\n"),
      });

      expect(subject.hasMovedFrom("base")).toBe(true);
    });

    it("lets the comparison decide when the fetch fails", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: failed("offline"),
        [TIP]: succeeded("base\n"),
      });

      expect(subject.hasMovedFrom("base")).toBe(false);
    });

    it("prints why a fetch failed, so a step-aside it causes is explained", async () => {
      expect.hasAssertions();

      const errors: string[] = [];
      vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
        errors.push(String(line));
      });
      const { service: subject } = await createService({
        [FETCH]: failed("fatal: could not read from remote\n", 128),
        [TIP]: succeeded("older\n"),
      });

      expect(subject.hasMovedFrom("base")).toBe(true);
      expect(errors).toStrictEqual(["fatal: could not read from remote"]);
    });
  });

  describe("hasMovedAfterQueueWait", () => {
    beforeEach(() => {
      vi.mocked(setTimeout).mockClear();
    });

    it("goes on at once when no merge group is queued", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: succeeded(),
        [TIP]: succeeded("base\n"),
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(false);
      expect(setTimeout).not.toHaveBeenCalled();
    });

    it("waits for a group that leaves the queue without merging", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: [QUEUED, QUEUED, succeeded()],
        [TIP]: succeeded("base\n"),
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(false);
      expect(setTimeout).toHaveBeenCalledTimes(2);
    });

    it("stops waiting as soon as a group merges", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: QUEUED,
        [TIP]: [succeeded("base\n"), succeeded("newer\n")],
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(true);
      expect(setTimeout).toHaveBeenCalledExactlyOnceWith(30_000);
    });

    it("notices a merge that emptied the queue", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: succeeded(),
        [TIP]: succeeded("newer\n"),
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(true);
    });

    it("goes on after the longest a group may take", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: QUEUED,
        [TIP]: succeeded("base\n"),
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(false);
      expect(setTimeout).toHaveBeenCalledTimes(64);
      expect(setTimeout).toHaveBeenLastCalledWith(30_000);
    });

    it("looks again when the queue cannot be read, and prints why", async () => {
      expect.hasAssertions();

      const errors: string[] = [];
      vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
        errors.push(String(line));
      });
      const { service: subject } = await createService({
        [FETCH]: succeeded(),
        [QUEUE]: [failed("offline\n", 128), succeeded()],
        [TIP]: succeeded("base\n"),
      });

      await expect(subject.hasMovedAfterQueueWait("base")).resolves.toBe(false);
      expect(setTimeout).toHaveBeenCalledExactlyOnceWith(30_000);
      expect(errors).toStrictEqual(["offline"]);
    });
  });

  describe("head", () => {
    it("prints the checked-out commit", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        "git rev-parse HEAD": succeeded("abc123\n"),
      });

      expect(subject.head()).toBe("abc123");
    });

    it("fails when git cannot name it", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        "git rev-parse HEAD": failed("not a repository", 128),
      });

      expect(() => subject.head()).toThrow(
        "❌ git rev-parse HEAD exited 128: not a repository",
      );
    });
  });

  describe("stepAsideFrom", () => {
    it("sets RELEASE_SUPERSEDED for later steps and says why", async () => {
      expect.hasAssertions();

      const environmentFile = path.join(
        createTemporaryDirectory("workspace", TEMPORARY_ROOT),
        "github-env",
      );
      fs.writeFileSync(environmentFile, "EARLIER=1\n");
      vi.stubEnv("GITHUB_ENV", environmentFile);
      const { service: subject } = await createService({
        "git rev-parse --short base": succeeded("abc123\n"),
        "git rev-parse --short FETCH_HEAD": succeeded("def456\n"),
      });

      subject.stepAsideFrom("base");

      expect(fs.readFileSync(environmentFile, "utf8")).toBe(
        "EARLIER=1\nRELEASE_SUPERSEDED=true\n",
      );
      expect(reportLines).toStrictEqual([
        "⏭️ main moved from abc123 to def456 during this run, whose release the newer run makes instead",
      ]);
    });

    it("fails when GITHUB_ENV is unset", async () => {
      expect.hasAssertions();

      vi.stubEnv("GITHUB_ENV", undefined);
      const { service: subject } = await createService({});

      expect(() => {
        subject.stepAsideFrom("base");
      }).toThrow("❌ GITHUB_ENV is unset");
    });
  });
});
