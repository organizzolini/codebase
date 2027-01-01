import { describe, expect, it, vi } from "vitest";

import { ExecutionService } from "@codebase/processes";
import { buildProcessesTestingModule } from "@codebase/processes/testing";
import { failed, succeeded } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { scriptCommands } from "../../../testing/mocks";

import { MainTipService } from "./main-tip.service";

import type { ProcessesFake, ScriptedCommand } from "../../../testing/mocks";

const FETCH = "git fetch --quiet origin main";
const TIP = "git rev-parse FETCH_HEAD";
const QUEUE = "git ls-remote origin refs/heads/gh-readonly-queue/main/*";
const QUEUED = succeeded(
  "fa03e72\trefs/heads/gh-readonly-queue/main/pr-1-dd4627d\n",
);

describe(MainTipService, () => {
  /** Builds the service over the processes fake, answering from the script. */
  const createService = async (
    script: Record<string, ScriptedCommand>,
  ): Promise<{ fake: ProcessesFake; service: MainTipService }> => {
    const { fake, module } = await buildProcessesTestingModule(MainTipService);

    scriptCommands(fake, script);

    return { fake, service: await module.resolve(MainTipService) };
  };

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(MainTipService, {
      mocks: [ExecutionService],
    });

    expect(instance).toBeInstanceOf(MainTipService);
  });

  describe("fetchTip", () => {
    it("fetches main and returns its tip", async () => {
      expect.hasAssertions();

      const { fake, service: subject } = await createService({
        [FETCH]: succeeded(),
        [TIP]: succeeded("base\n"),
      });

      expect(subject.fetchTip()).toBe("base");
      expect(fake.commands).toStrictEqual([FETCH, TIP]);
    });

    it("returns the last fetched tip when the fetch fails", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [FETCH]: failed("offline"),
        [TIP]: succeeded("base\n"),
      });

      expect(subject.fetchTip()).toBe("base");
    });

    it("prints why a fetch failed, so a wrong tip is explained", async () => {
      expect.hasAssertions();

      const errors: string[] = [];
      vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
        errors.push(String(line));
      });
      const { service: subject } = await createService({
        [FETCH]: failed("fatal: could not read from remote\n", 128),
        [TIP]: succeeded("older\n"),
      });

      expect(subject.fetchTip()).toBe("older");
      expect(errors).toStrictEqual(["fatal: could not read from remote"]);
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

  describe("isQueueBusy", () => {
    it("is busy while a merge group is queued", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({ [QUEUE]: QUEUED });

      expect(subject.isQueueBusy()).toBe(true);
    });

    it("is free when no merge group is queued", async () => {
      expect.hasAssertions();

      const { service: subject } = await createService({
        [QUEUE]: succeeded(),
      });

      expect(subject.isQueueBusy()).toBe(false);
    });

    it("counts as busy when it cannot be read, and prints why", async () => {
      expect.hasAssertions();

      const errors: string[] = [];
      vi.spyOn(console, "error").mockImplementation((line: unknown): void => {
        errors.push(String(line));
      });
      const { service: subject } = await createService({
        [QUEUE]: failed("offline\n", 128),
      });

      expect(subject.isQueueBusy()).toBe(true);
      expect(errors).toStrictEqual(["offline"]);
    });
  });
});
