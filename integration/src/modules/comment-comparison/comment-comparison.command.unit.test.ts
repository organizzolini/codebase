import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CommentComparisonCommand } from "./comment-comparison.command";
import { CommentComparisonService } from "./comment-comparison.service";

describe(CommentComparisonCommand, () => {
  const originalExitCode = process.exitCode;
  const comment = vi.fn<CommentComparisonService["comment"]>();
  const providers = [
    { provide: CommentComparisonService, useValue: { comment } },
  ];
  let command: CommentComparisonCommand;

  beforeAll(async () => {
    const { module } = await buildTestingModule(CommentComparisonCommand, {
      providers,
    });

    command = await module.resolve(CommentComparisonCommand);
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
  });

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(CommentComparisonCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(CommentComparisonCommand);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(CommentComparisonCommand, { providers });
  });

  it("comments for the tool it is given, and prints the lines", async () => {
    expect.hasAssertions();

    const printed: string[] = [];

    vi.spyOn(console, "info").mockImplementation((line: string) => {
      printed.push(line);
    });
    comment.mockReturnValue({ exitCode: 0, lines: ["one"] });

    await command.run(["codometer"]);

    expect(comment).toHaveBeenCalledWith("codometer");
    expect(printed).toStrictEqual(["one"]);
    expect(process.exitCode).toBe(0);
  });

  it("prints the lines as errors and takes the exit code on failure", async () => {
    expect.hasAssertions();

    const printed: string[] = [];

    vi.spyOn(console, "error").mockImplementation((line: string) => {
      printed.push(line);
    });
    comment.mockReturnValue({ exitCode: 4, lines: ["bad"] });

    await command.run([]);

    expect(comment).toHaveBeenLastCalledWith("");
    expect(printed).toStrictEqual(["bad"]);
    expect(process.exitCode).toBe(4);
  });
});
