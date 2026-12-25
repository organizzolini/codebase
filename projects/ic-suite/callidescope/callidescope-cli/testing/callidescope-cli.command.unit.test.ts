import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallidescopeCliCommand } from "../src/callidescope-cli.command";

/** The commander program nest-commander hands the command. */
type Program = Parameters<CallidescopeCliCommand["setCommand"]>[0];

describe(CallidescopeCliCommand, () => {
  let command: CallidescopeCliCommand;
  let program: Program;
  let outputHelp: () => void;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(CallidescopeCliCommand);
    command = instance;
    outputHelp = vi.fn<() => void>();
    program = createMock<Program>({ outputHelp });
    command.setCommand(program);
  });

  it("resolves with its dependencies", () => {
    expect(command).toBeInstanceOf(CallidescopeCliCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(CallidescopeCliCommand);
  });

  it("asks commander to print the help after an error of its own", () => {
    expect(program.showHelpAfterError).toHaveBeenCalledWith();
    expect(program.addHelpCommand).toHaveBeenCalledWith(true);
  });

  it("prints the help to standard error when no command is named", async () => {
    const exitCode = captureExitCode();

    await command.run([]);

    expect(outputHelp).toHaveBeenCalledWith({ error: true });
    expect(exitCode()).toBe(1);
    expect(program.error).not.toHaveBeenCalled();
  });

  it("refuses a command there is none of by its name", async () => {
    await command.run(["trace"]);

    expect(program.error).toHaveBeenCalledWith(
      "error: unknown command 'trace'",
    );
  });
});
