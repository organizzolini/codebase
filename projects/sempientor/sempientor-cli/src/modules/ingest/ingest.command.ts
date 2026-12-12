import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorIngestionService } from "@codebase/sempientor-core";

import type { IngestCommandOptions } from "./ingest.types";

/**
 * Reads a local lexicon snapshot into the sempientor database and logs the
 * run's summary. Rerunning after an interruption resumes after the last
 * committed batch; rerunning a finished snapshot changes nothing.
 */
@Command({
  description:
    "Read a local snapshot of the English Wiktionary extract (kaikki.org JSONL) into the attested words, senses and pronunciations, resuming after the last committed batch when an earlier run was interrupted",
  name: "ingest",
})
@Injectable()
export class IngestCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorIngestionService)
    private readonly ingestionService: SempientorIngestionService,
  ) {
    super();
    this.logger.setContext(IngestCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--file`, the path of the snapshot to read, passed through unchanged. */
  @Option({
    description: "Path of the lexicon snapshot (one JSON entry per line)",
    flags: "-f, --file <path>",
    required: true,
  })
  parseFile(value: string): string {
    return value;
  }

  /** Ingests the snapshot and logs entries read, rows written, lines skipped and the resume point. */
  async run(
    _passedParameters: string[],
    options: IngestCommandOptions,
  ): Promise<void> {
    const summary = await this.ingestionService.ingestFile(options.file);

    this.logger.log("✨ Ingested the lexicon snapshot", undefined, {
      ...summary,
    });
  }
}
