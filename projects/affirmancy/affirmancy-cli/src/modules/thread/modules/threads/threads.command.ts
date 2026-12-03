import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { THREAD_KINDS, ThreadsService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { DEFAULT_THREAD_LIMIT } from "../../../input/input.constants";
import { InputService } from "../../../input/input.service";

import type { ThreadsFlags } from "../../../input/input.types";

/**
 * Lists earlier threads, newest first, read from the LangGraph checkpoints. It
 * needs only Postgres. Narrow it with `--kind`, `--subject <slug>` and
 * `--limit`; read one thread in full with `thread <thread id>`.
 */
@Command({
  description:
    "List earlier threads, newest first: thread id, kind, subject, status, start time, steps and total tokens; narrow with --kind, --subject and --limit (default 20), then read one with thread <thread id>",
  name: "threads",
})
@Injectable()
export class ThreadsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly input: InputService,
    private readonly threads: ThreadsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ThreadsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--kind`; the input service checks it is one of the thread kinds. */
  @Option({
    description: `Only threads of this kind: ${THREAD_KINDS.join(", ")} (or AFFIRMANCY_KIND)`,
    flags: "-k, --kind <kind>",
  })
  parseKind(value: string): string {
    return value;
  }

  /** Reads `--limit`; the input service checks it is a whole number of at least 1. */
  @Option({
    description: `How many threads to show at most (default ${DEFAULT_THREAD_LIMIT}; or AFFIRMANCY_LIMIT)`,
    flags: "-l, --limit <count>",
  })
  parseLimit(value: string): string {
    return value;
  }

  /** Reads `--subject`, a subject slug. */
  @Option({
    description:
      "Only threads of the subject with this slug (or AFFIRMANCY_SUBJECT)",
    flags: "-s, --subject <slug>",
  })
  parseSubject(value: string): string {
    return value;
  }

  /** Prints the matching threads as an aligned table, or says there are none. */
  async run(_passedParameters: string[], options: ThreadsFlags): Promise<void> {
    const input = this.input.threadsInput(options);

    this.logger.debug("🔎 Listing threads", undefined, { ...input });

    process.stdout.write(`${await this.threads.renderThreads(input)}\n`);
  }
}
