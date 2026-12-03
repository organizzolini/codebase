import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AffirmancyThreadsService } from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../../../testing/standard-output";

import { ThreadsCommand } from "./threads.command";
import {
  DEFAULT_THREAD_LIMIT,
  InvalidThreadOptionError,
} from "./threads.constants";

import type { ThreadRow } from "@codebase/affirmancy-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [AffirmancyThreadsService] };

const THREAD: ThreadRow = {
  kind: "affirmations",
  startedAt: new Date("2026-12-02T14:03:11Z"),
  status: "completed",
  stepCount: 12,
  subjectSlug: "fehu",
  subjectType: "rune",
  threadId: "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11",
  totalTokens: 6860,
};

describe(ThreadsCommand, () => {
  let built: BuiltTestingModule<ThreadsCommand>;
  let command: ThreadsCommand;
  let history: DeepMocked<AffirmancyThreadsService>;

  beforeAll(async () => {
    built = await buildTestingModule(ThreadsCommand, moduleOptions);
    command = built.instance;
    history = built.mock(AffirmancyThreadsService);
  });

  beforeEach(() => {
    history.listThreads.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ThreadsCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ThreadsCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ThreadsCommand, moduleOptions);
  });

  describe("options", () => {
    it("accepts each thread kind", () => {
      expect(command.parseKind("affirmations")).toBe("affirmations");
      expect(command.parseKind("reference")).toBe("reference");
      expect(command.parseKind("semantic")).toBe("semantic");
    });

    it("refuses another kind, naming the choices", () => {
      expect(() => command.parseKind("poem")).toThrow(
        new InvalidThreadOptionError(
          '--kind must be one of affirmations, reference, semantic, not "poem"',
        ),
      );
    });

    it("reads --limit as a whole number", () => {
      expect(command.parseLimit("5")).toBe(5);
    });

    it.each(["0", "-3", "2.5", "many", ""])("refuses --limit %j", (value) => {
      expect(() => command.parseLimit(value)).toThrow(InvalidThreadOptionError);
    });

    it("reads --subject as it is", () => {
      expect(command.parseSubject("fehu")).toBe("fehu");
    });
  });

  describe("run", () => {
    it("asks for the default number of threads and prints them as a table", async () => {
      expect.hasAssertions();

      history.listThreads.mockResolvedValue([THREAD]);

      const output = await captureStandardOutput(async () =>
        command.run([], {}),
      );

      expect(history.listThreads).toHaveBeenCalledExactlyOnceWith({
        limit: DEFAULT_THREAD_LIMIT,
      });
      expect(output).toBe(
        [
          "THREAD ID                             KIND          SUBJECT    STATUS     STARTED               STEPS  TOKENS",
          "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11  affirmations  rune/fehu  completed  2026-12-02T14:03:11Z     12    6860",
          "",
        ].join("\n"),
      );
    });

    it("passes the kind, subject and limit on", async () => {
      expect.hasAssertions();

      history.listThreads.mockResolvedValue([THREAD]);

      await captureStandardOutput(async () =>
        command.run([], { kind: "semantic", limit: 3, subject: "fehu" }),
      );

      expect(history.listThreads).toHaveBeenCalledExactlyOnceWith({
        kind: "semantic",
        limit: 3,
        subjectSlug: "fehu",
      });
    });

    it("says so when no thread matches", async () => {
      expect.hasAssertions();

      history.listThreads.mockResolvedValue([]);

      await expect(
        captureStandardOutput(async () => command.run([], {})),
      ).resolves.toBe("No threads match.\n");
    });
  });
});
