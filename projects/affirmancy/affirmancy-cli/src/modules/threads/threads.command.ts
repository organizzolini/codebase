import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import {
  AffirmancyThreadsService,
  THREAD_KINDS,
} from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import {
  DEFAULT_THREAD_LIMIT,
  InvalidThreadOptionError,
} from "./threads.constants";
import { formatThreadTable } from "./threads.utilities";

import type { ThreadsCommandOptions } from "./threads.types";
import type { ThreadKind } from "@codebase/affirmancy-core";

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
    private readonly affirmancyThreads: AffirmancyThreadsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ThreadsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--kind`, which must be one of the thread kinds. */
  @Option({
    description: `Only threads of this kind: ${THREAD_KINDS.join(", ")}`,
    flags: "-k, --kind <kind>",
  })
  parseKind(value: string): ThreadKind {
    const kind = THREAD_KINDS.find((candidate) => candidate === value);

    if (kind === undefined) {
      throw new InvalidThreadOptionError(
        `--kind must be one of ${THREAD_KINDS.join(", ")}, not "${value}"`,
      );
    }

    return kind;
  }

  /** Reads `--limit`, which must be a whole number of at least 1. */
  @Option({
    description: `How many threads to show at most (default ${DEFAULT_THREAD_LIMIT})`,
    flags: "-l, --limit <count>",
  })
  parseLimit(value: string): number {
    const limit = Number(value);

    if (!Number.isInteger(limit) || limit < 1) {
      throw new InvalidThreadOptionError(
        `--limit must be a whole number of at least 1, not "${value}"`,
      );
    }

    return limit;
  }

  /** Reads `--subject`, a subject slug. */
  @Option({
    description: "Only threads of the subject with this slug",
    flags: "-s, --subject <slug>",
  })
  parseSubject(value: string): string {
    return value;
  }

  /** Prints the matching threads as an aligned table, or says there are none. */
  async run(
    _passedParameters: string[],
    options: ThreadsCommandOptions,
  ): Promise<void> {
    this.logger.debug("🔎 Listing threads", undefined, { ...options });

    const threads = await this.affirmancyThreads.listThreads({
      limit: options.limit ?? DEFAULT_THREAD_LIMIT,
      ...(options.kind === undefined ? {} : { kind: options.kind }),
      ...(options.subject === undefined
        ? {}
        : { subjectSlug: options.subject }),
    });

    process.stdout.write(
      threads.length === 0
        ? "No threads match.\n"
        : `${formatThreadTable(threads).join("\n")}\n`,
    );
  }
}
