import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import {
  AffirmancyThreadsService,
  THREAD_VIEW_FORMATS,
} from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import {
  InvalidThreadFormatError,
  InvalidThreadIdError,
  THREAD_ID_PATTERN,
} from "./thread.constants";

import type { ThreadCommandOptions } from "./thread.types";
import type { ThreadViewFormat } from "@codebase/affirmancy-core";

/**
 * Prints one earlier thread read from its LangGraph checkpoints, as markdown or
 * (`--format json`) JSON: header, sources, documents, the affirmations with
 * their verdicts, validation failures and usage. `--messages` adds every step's
 * model messages. It needs only Postgres.
 */
@Command({
  arguments: "<thread-id>",
  description:
    "Print one earlier thread by its thread id (see threads): status, sources, documents, affirmations with their verdicts, validation failures and token usage; add --messages for the model messages of every step and --format json for JSON instead of markdown",
  name: "thread",
})
@Injectable()
export class ThreadCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly affirmancyThreads: AffirmancyThreadsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ThreadCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--format`, which must be one of the thread formats. */
  @Option({
    description: `The text to print: ${THREAD_VIEW_FORMATS.join(" or ")} (default markdown)`,
    flags: "-f, --format <format>",
  })
  parseFormat(value: string): ThreadViewFormat {
    const format = THREAD_VIEW_FORMATS.find((candidate) => candidate === value);

    if (format === undefined) {
      throw new InvalidThreadFormatError(value);
    }

    return format;
  }

  /** Turns on `--messages`, which takes no value. */
  @Option({
    description: "Also print the model messages of every step",
    flags: "-m, --messages",
  })
  parseMessages(): boolean {
    return true;
  }

  /** Prints the thread; rejects an id that is not a UUID before any query. */
  async run(
    passedParameters: string[],
    options: ThreadCommandOptions,
  ): Promise<void> {
    const [threadId] = passedParameters;

    if (threadId === undefined || !THREAD_ID_PATTERN.test(threadId)) {
      throw new InvalidThreadIdError(threadId);
    }

    this.logger.debug("🔎 Reading thread", undefined, { threadId });

    const text = await this.affirmancyThreads.renderThread(threadId, {
      format: options.format ?? "markdown",
      includeMessages: options.messages === true,
    });

    process.stdout.write(`${text}\n`);
  }
}
