import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { AffirmancyThreadsService } from "@codebase/affirmancy-core";
import { ThreadNotFoundError } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../testing/standard-output";

import { ThreadCommand } from "./thread.command";
import { InvalidThreadIdError } from "./thread.constants";

import type { ThreadView } from "@codebase/affirmancy-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [AffirmancyThreadsService] };

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

const VIEW: ThreadView = {
  categorySlug: "rune",
  combinations: [],
  documents: [],
  kind: "semantic",
  startedAt: new Date("2026-12-02T14:03:11Z"),
  status: "completed",
  stepCount: 3,
  subjectId: "subject-1",
  subjectSlug: "fehu",
  threadId: THREAD_ID,
  tokenUsage: { inputTokens: 10, outputTokens: 5, totalTokens: 15 },
  totalTokens: 15,
  validationFailures: [],
};

describe(ThreadCommand, () => {
  let built: BuiltTestingModule<ThreadCommand>;
  let command: ThreadCommand;
  let history: DeepMocked<AffirmancyThreadsService>;

  beforeAll(async () => {
    built = await buildTestingModule(ThreadCommand, moduleOptions);
    command = built.instance;
    history = built.mock(AffirmancyThreadsService);
  });

  beforeEach(() => {
    history.viewThread.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ThreadCommand, moduleOptions);

    expect(instance).toBeInstanceOf(ThreadCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ThreadCommand, moduleOptions);
  });

  it("turns --messages on", () => {
    expect(command.parseMessages()).toBe(true);
  });

  describe("run", () => {
    it("prints the thread without the messages by default", async () => {
      expect.hasAssertions();

      history.viewThread.mockResolvedValue(VIEW);

      const output = await captureStandardOutput(async () =>
        command.run([THREAD_ID], {}),
      );

      expect(history.viewThread).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
        includeMessages: false,
      });
      expect(output).toMatch(
        new RegExp(String.raw`^Thread ${THREAD_ID}\n`, "u"),
      );
      expect(output).toContain("  Kind     semantic\n");
    });

    it("asks for the messages when --messages is given", async () => {
      expect.hasAssertions();

      history.viewThread.mockResolvedValue(VIEW);

      await captureStandardOutput(async () =>
        command.run([THREAD_ID], { messages: true }),
      );

      expect(history.viewThread).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
        includeMessages: true,
      });
    });

    it.each(["not-a-uuid", "4b1f6f0e-6a53-4c43-a1c1", `${THREAD_ID}0`])(
      "rejects %j before any query",
      async (value) => {
        expect.hasAssertions();

        await expect(command.run([value], {})).rejects.toThrow(
          new InvalidThreadIdError(value),
        );

        expect(history.viewThread).not.toHaveBeenCalled();
      },
    );

    it("asks for the id when none is given", async () => {
      expect.hasAssertions();

      await expect(command.run([], {})).rejects.toThrow(
        /^Give the id of a thread/u,
      );

      expect(history.viewThread).not.toHaveBeenCalled();
    });

    it("lets the unknown-thread error, which names the id, through", async () => {
      expect.hasAssertions();

      history.viewThread.mockRejectedValue(new ThreadNotFoundError(THREAD_ID));

      await expect(command.run([THREAD_ID], {})).rejects.toThrow(
        `No thread has the id ${THREAD_ID}`,
      );
    });
  });
});
