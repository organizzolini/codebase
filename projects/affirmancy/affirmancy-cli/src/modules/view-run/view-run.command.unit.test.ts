import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { RunHistoryService, RunNotFoundError } from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../testing/standard-output";

import { ViewRunCommand } from "./view-run.command";
import { InvalidThreadIdError } from "./view-run.constants";

import type { RunView } from "@codebase/affirmancy-core";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [RunHistoryService] };

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

const VIEW: RunView = {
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

describe(ViewRunCommand, () => {
  let built: BuiltTestingModule<ViewRunCommand>;
  let command: ViewRunCommand;
  let history: DeepMocked<RunHistoryService>;

  beforeAll(async () => {
    built = await buildTestingModule(ViewRunCommand, moduleOptions);
    command = built.instance;
    history = built.mock(RunHistoryService);
  });

  beforeEach(() => {
    history.viewRun.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ViewRunCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ViewRunCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ViewRunCommand, moduleOptions);
  });

  it("turns --messages on", () => {
    expect(command.parseMessages()).toBe(true);
  });

  describe("run", () => {
    it("prints the run without the messages by default", async () => {
      expect.hasAssertions();

      history.viewRun.mockResolvedValue(VIEW);

      const output = await captureStandardOutput(async () =>
        command.run([THREAD_ID], {}),
      );

      expect(history.viewRun).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
        includeMessages: false,
      });
      expect(output).toMatch(new RegExp(String.raw`^Run ${THREAD_ID}\n`, "u"));
      expect(output).toContain("  Kind     semantic\n");
    });

    it("asks for the messages when --messages is given", async () => {
      expect.hasAssertions();

      history.viewRun.mockResolvedValue(VIEW);

      await captureStandardOutput(async () =>
        command.run([THREAD_ID], { messages: true }),
      );

      expect(history.viewRun).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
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

        expect(history.viewRun).not.toHaveBeenCalled();
      },
    );

    it("asks for the id when none is given", async () => {
      expect.hasAssertions();

      await expect(command.run([], {})).rejects.toThrow(
        /^Give the thread id of a run/u,
      );

      expect(history.viewRun).not.toHaveBeenCalled();
    });

    it("lets the unknown-run error, which names the id, through", async () => {
      expect.hasAssertions();

      history.viewRun.mockRejectedValue(new RunNotFoundError(THREAD_ID));

      await expect(command.run([THREAD_ID], {})).rejects.toThrow(
        `No run has the thread id ${THREAD_ID}`,
      );
    });
  });
});
