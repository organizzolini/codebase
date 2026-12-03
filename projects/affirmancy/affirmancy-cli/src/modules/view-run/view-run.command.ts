import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { RunHistoryService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { InvalidThreadIdError, THREAD_ID_PATTERN } from "./view-run.constants";
import { formatRunView } from "./view-run.utilities";

import type { ViewRunCommandOptions } from "./view-run.types";

/**
 * Prints one earlier run read from its LangGraph checkpoints: header, sources,
 * documents, the affirmations with their verdicts, validation failures and
 * usage. `--messages` adds every step's model messages. It needs only Postgres.
 */
@Command({
  arguments: "<thread-id>",
  description:
    "Print one earlier run by its thread id (see list-runs): status, sources, documents, affirmations with their verdicts, validation failures and token usage; add --messages for the model messages of every step",
  name: "view-run",
})
@Injectable()
export class ViewRunCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly runHistory: RunHistoryService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ViewRunCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Turns on `--messages`, which takes no value. */
  @Option({
    description: "Also print the model messages of every step",
    flags: "-m, --messages",
  })
  parseMessages(): boolean {
    return true;
  }

  /** Prints the run; rejects an id that is not a UUID before any query. */
  async run(
    passedParameters: string[],
    options: ViewRunCommandOptions,
  ): Promise<void> {
    const [threadId] = passedParameters;

    if (threadId === undefined || !THREAD_ID_PATTERN.test(threadId)) {
      throw new InvalidThreadIdError(threadId);
    }

    this.logger.debug("🔎 Reading run", undefined, { threadId });

    const view = await this.runHistory.viewRun(threadId, {
      includeMessages: options.messages === true,
    });

    process.stdout.write(`${formatRunView(view).join("\n")}\n`);
  }
}
