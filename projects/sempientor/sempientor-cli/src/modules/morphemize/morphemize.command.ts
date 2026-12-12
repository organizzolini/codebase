import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorMorphemizeService } from "@codebase/sempientor-core";

import type { MorphemizeCommandOptions } from "./morphemize.types";

/**
 * Reads a local lexicon snapshot into the morphemes composing each ingested
 * word and logs the run's summary. Rerunning after an interruption resumes
 * after the last committed batch; rerunning a finished snapshot changes nothing.
 */
@Command({
  description:
    "Read a local snapshot of the English Wiktionary extract (kaikki.org JSONL) into the morphemes composing each ingested word, each classified by where it attaches, resuming after the last committed batch when an earlier run was interrupted",
  name: "morphemize",
})
@Injectable()
export class MorphemizeCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorMorphemizeService)
    private readonly morphemizeService: SempientorMorphemizeService,
  ) {
    super();
    this.logger.setContext(MorphemizeCommand.name);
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

  /** Morphemizes the snapshot and logs entries read, words decomposed or not, lines skipped and the resume point. */
  async run(
    _passedParameters: string[],
    options: MorphemizeCommandOptions,
  ): Promise<void> {
    const summary = await this.morphemizeService.morphemizeFile(options.file);

    this.logger.log("✨ Morphemized the lexicon snapshot", undefined, {
      ...summary,
    });
  }
}
