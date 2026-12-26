import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CallidescopeCliCommand } from "../src/callidescope-cli.command";

/** The commander program nest-commander hands the command. */
type Program = Parameters<CallidescopeCliCommand["setCommand"]>[0];

describe(CallidescopeCliCommand, () => {
  let command: CallidescopeCliCommand;
  let program: Program;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(CallidescopeCliCommand);
    command = instance;
    program = createMock<Program>();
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

  it("refuses to run when no command is named", async () => {
    await command.run([]);

    expect(program.error).toHaveBeenCalledWith("error: no command named");
  });

  it("refuses a command there is none of by its name", async () => {
    await command.run(["trace"]);

    expect(program.error).toHaveBeenCalledWith(
      "error: unknown command 'trace'",
    );
  });
});
