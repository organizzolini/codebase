import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { ThreadsService } from "@codebase/affirmancy-core";
import { ThreadNotFoundError } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../testing/standard-output";
import { InputService } from "../input/input.service";

import { ThreadCommand } from "./thread.command";
import { InvalidThreadIdError } from "./thread.constants";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [InputService, ThreadsService] };

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

const TEXT = `# Thread ${THREAD_ID}\n\n- **Kind:** reference`;

describe(ThreadCommand, () => {
  let built: BuiltTestingModule<ThreadCommand>;
  let command: ThreadCommand;
  let history: DeepMocked<ThreadsService>;
  let input: DeepMocked<InputService>;

  beforeAll(async () => {
    built = await buildTestingModule(ThreadCommand, moduleOptions);
    command = built.instance;
    history = built.mock(ThreadsService);
    input = built.mock(InputService);
  });

  beforeEach(() => {
    history.renderThread.mockReset();
    input.threadInput.mockReset();
    input.threadInput.mockReturnValue({
      format: "markdown",
      includeMessages: false,
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ThreadCommand, moduleOptions);

    expect(instance).toBeInstanceOf(ThreadCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ThreadCommand, moduleOptions);
  });

  it("hands --format on as text, for the input service to check", () => {
    expect(command.parseFormat("json")).toBe("json");
  });

  it("turns --messages on", () => {
    expect(command.parseMessages()).toBe(true);
  });

  describe("run", () => {
    it("prints the thread as the resolved input asks", async () => {
      expect.hasAssertions();

      input.threadInput.mockReturnValue({
        format: "json",
        includeMessages: true,
      });
      history.renderThread.mockResolvedValue("{}");

      const output = await captureStandardOutput(async () =>
        command.run([THREAD_ID], { format: "json", messages: true }),
      );

      expect(input.threadInput).toHaveBeenCalledExactlyOnceWith({
        format: "json",
        messages: true,
      });
      expect(history.renderThread).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
        format: "json",
        includeMessages: true,
      });
      expect(output).toBe("{}\n");
    });

    it("prints markdown without the messages when the input says so", async () => {
      expect.hasAssertions();

      history.renderThread.mockResolvedValue(TEXT);

      const output = await captureStandardOutput(async () =>
        command.run([THREAD_ID], {}),
      );

      expect(history.renderThread).toHaveBeenCalledExactlyOnceWith(THREAD_ID, {
        format: "markdown",
        includeMessages: false,
      });
      expect(output).toBe(`${TEXT}\n`);
    });

    it("lets an input error through before any query", async () => {
      expect.hasAssertions();

      input.threadInput.mockImplementation(() => {
        throw new Error("--format (or AFFIRMANCY_FORMAT) must be one of json");
      });

      await expect(
        command.run([THREAD_ID], { format: "yaml" }),
      ).rejects.toThrow("--format (or AFFIRMANCY_FORMAT)");

      expect(history.renderThread).not.toHaveBeenCalled();
    });

    it.each(["not-a-uuid", "4b1f6f0e-6a53-4c43-a1c1", `${THREAD_ID}0`])(
      "rejects %j before any query",
      async (value) => {
        expect.hasAssertions();

        await expect(command.run([value], {})).rejects.toThrow(
          new InvalidThreadIdError(value),
        );

        expect(history.renderThread).not.toHaveBeenCalled();
      },
    );

    it("asks for the id when none is given", async () => {
      expect.hasAssertions();

      await expect(command.run([], {})).rejects.toThrow(
        /^Give the id of a thread/u,
      );

      expect(history.renderThread).not.toHaveBeenCalled();
    });

    it("lets the unknown-thread error, which names the id, through", async () => {
      expect.hasAssertions();

      history.renderThread.mockRejectedValue(
        new ThreadNotFoundError(THREAD_ID),
      );

      await expect(command.run([THREAD_ID], {})).rejects.toThrow(
        `No thread has the id ${THREAD_ID}`,
      );
    });
  });
});
