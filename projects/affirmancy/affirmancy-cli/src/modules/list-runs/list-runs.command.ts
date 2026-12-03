import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { RUN_KINDS, RunHistoryService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import {
  DEFAULT_RUN_LIMIT,
  InvalidRunOptionError,
} from "./list-runs.constants";
import { formatRunTable } from "./list-runs.utilities";

import type { ListRunsCommandOptions } from "./list-runs.types";
import type { RunKind } from "@codebase/affirmancy-core";

/**
 * Lists earlier runs, newest first, read from the LangGraph checkpoints. It
 * needs only Postgres. Narrow it with `--kind`, `--subject <slug>` and
 * `--limit`; read one run in full with `view-run <thread id>`.
 */
@Command({
  description:
    "List earlier runs, newest first: thread id, kind, subject, status, start time, steps and total tokens; narrow with --kind, --subject and --limit (default 20), then read one with view-run <thread id>",
  name: "list-runs",
})
@Injectable()
export class ListRunsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly runHistory: RunHistoryService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ListRunsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads `--kind`, which must be one of the run kinds. */
  @Option({
    description: `Only runs of this kind: ${RUN_KINDS.join(", ")}`,
    flags: "-k, --kind <kind>",
  })
  parseKind(value: string): RunKind {
    const kind = RUN_KINDS.find((candidate) => candidate === value);

    if (kind === undefined) {
      throw new InvalidRunOptionError(
        `--kind must be one of ${RUN_KINDS.join(", ")}, not "${value}"`,
      );
    }

    return kind;
  }

  /** Reads `--limit`, which must be a whole number of at least 1. */
  @Option({
    description: `How many runs to show at most (default ${DEFAULT_RUN_LIMIT})`,
    flags: "-l, --limit <count>",
  })
  parseLimit(value: string): number {
    const limit = Number(value);

    if (!Number.isInteger(limit) || limit < 1) {
      throw new InvalidRunOptionError(
        `--limit must be a whole number of at least 1, not "${value}"`,
      );
    }

    return limit;
  }

  /** Reads `--subject`, a subject slug. */
  @Option({
    description: "Only runs of the subject with this slug",
    flags: "-s, --subject <slug>",
  })
  parseSubject(value: string): string {
    return value;
  }

  /** Prints the matching runs as an aligned table, or says there are none. */
  async run(
    _passedParameters: string[],
    options: ListRunsCommandOptions,
  ): Promise<void> {
    this.logger.debug("🔎 Listing runs", undefined, { ...options });

    const runs = await this.runHistory.listRuns({
      limit: options.limit ?? DEFAULT_RUN_LIMIT,
      ...(options.kind === undefined ? {} : { kind: options.kind }),
      ...(options.subject === undefined
        ? {}
        : { subjectSlug: options.subject }),
    });

    process.stdout.write(
      runs.length === 0
        ? "No runs match.\n"
        : `${formatRunTable(runs).join("\n")}\n`,
    );
  }
}
