import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { ThreadsService } from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { captureStandardOutput } from "../../../../../testing/standard-output";
import { InputService } from "../../../input/input.service";

import { ThreadsCommand } from "./threads.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [InputService, ThreadsService] };

describe(ThreadsCommand, () => {
  let built: BuiltTestingModule<ThreadsCommand>;
  let command: ThreadsCommand;
  let input: DeepMocked<InputService>;
  let threads: DeepMocked<ThreadsService>;

  beforeAll(async () => {
    built = await buildTestingModule(ThreadsCommand, moduleOptions);
    command = built.instance;
    input = built.mock(InputService);
    threads = built.mock(ThreadsService);
  });

  beforeEach(() => {
    input.threadsInput.mockReset();
    threads.renderThreads.mockReset();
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
    it("hands each flag's text on, for the input service to check", () => {
      expect(command.parseKind("reference")).toBe("reference");
      expect(command.parseLimit("5")).toBe("5");
      expect(command.parseSubject("fehu")).toBe("fehu");
    });
  });

  describe("run", () => {
    it("resolves the flags, then prints the rendered threads", async () => {
      expect.hasAssertions();

      const resolved = { kind: "reference", limit: 3, subjectSlug: "fehu" };

      input.threadsInput.mockReturnValue(resolved as never);
      threads.renderThreads.mockResolvedValue("THREAD ID  KIND");

      const output = await captureStandardOutput(async () =>
        command.run([], { kind: "reference", limit: "3", subject: "fehu" }),
      );

      expect(input.threadsInput).toHaveBeenCalledExactlyOnceWith({
        kind: "reference",
        limit: "3",
        subject: "fehu",
      });
      expect(threads.renderThreads).toHaveBeenCalledExactlyOnceWith(resolved);
      expect(output).toBe("THREAD ID  KIND\n");
    });

    it("lets an input error through before any query", async () => {
      expect.hasAssertions();

      input.threadsInput.mockImplementation(() => {
        throw new Error("--limit (or AFFIRMANCY_LIMIT) must be a whole number");
      });

      await expect(command.run([], { limit: "many" })).rejects.toThrow(
        "--limit (or AFFIRMANCY_LIMIT)",
      );

      expect(threads.renderThreads).not.toHaveBeenCalled();
    });
  });
});
