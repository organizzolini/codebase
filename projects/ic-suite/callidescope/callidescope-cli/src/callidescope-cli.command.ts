import { Injectable } from "@nestjs/common";
import { CommandRunner, RootCommand } from "nest-commander";

import { LoggerService } from "@codebase/observability";

/**
 * What `callidescope` does when no command is named: there is no default one, so
 * it prints the help and fails.
 */
// Written by hand: conformetry's command template wants `@Command`, and a root needs `@RootCommand`.
@Injectable()
@RootCommand({
  description: "Measure and compare the call stacks of a workspace",
  name: "callidescope",
})
export class CallidescopeCliCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    super();
    this.logger.setContext(CallidescopeCliCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Fails, saying which command is unknown or that none was named; commander adds the help. */
  public async run([unknown]: string[]): Promise<void> {
    await Promise.resolve();

    this.command.error(
      unknown === undefined
        ? "error: no command named"
        : `error: unknown command '${unknown}'`,
    );
  }

  /**
   * Prints the help, to standard error, after a refused flag too. Having its own
   * action takes commander's `help` command away, so it is asked for.
   */
  public override setCommand(
    command: Parameters<CommandRunner["setCommand"]>[0],
  ): this {
    command.showHelpAfterError();
    command.addHelpCommand(true);

    return super.setCommand(command);
  }
}
