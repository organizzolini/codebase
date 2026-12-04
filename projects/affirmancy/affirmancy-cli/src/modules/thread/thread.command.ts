import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { THREAD_VIEW_FORMATS, ThreadsService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { InputService } from "../input/input.service";

import { InvalidThreadIdError, THREAD_ID_PATTERN } from "./thread.constants";

import type { ThreadFlags } from "../input/input.types";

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
    private readonly input: InputService,
    private readonly threads: ThreadsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ThreadCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--format`; the input service checks it is one of the thread formats. */
  @Option({
    description: `The text to print: ${THREAD_VIEW_FORMATS.join(" or ")} (default markdown; or AFFIRMANCY_FORMAT)`,
    flags: "-f, --format <format>",
  })
  parseFormat(value: string): string {
    return value;
  }

  /** Turns on `--messages`, which takes no value. */
  @Option({
    description:
      "Also print the model messages of every step (or AFFIRMANCY_MESSAGES=true)",
    flags: "-m, --messages",
  })
  parseMessages(): boolean {
    return true;
  }

  /** Prints the thread; rejects an id that is not a UUID before any query. */
  async run(passedParameters: string[], options: ThreadFlags): Promise<void> {
    const [threadId] = passedParameters;

    if (threadId === undefined || !THREAD_ID_PATTERN.test(threadId)) {
      throw new InvalidThreadIdError(threadId);
    }

    const { format, includeMessages } = this.input.threadInput(options);

    this.logger.debug("🔎 Reading thread", undefined, { format, threadId });

    const text = await this.threads.renderThread(threadId, {
      format,
      includeMessages,
    });

    process.stdout.write(`${text}\n`);
  }
}
