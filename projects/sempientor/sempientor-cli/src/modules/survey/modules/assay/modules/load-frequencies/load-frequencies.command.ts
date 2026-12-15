import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorAttestCandidatesService } from "@codebase/sempientor-core";

import type { LoadFrequenciesCommandOptions } from "./load-frequencies.types";

/**
 * Loads a local word-frequency corpus file, the input attestation checks
 * candidates against, and logs the run's summary. Rerunning after an
 * interruption resumes after the last committed batch.
 */
@Command({
  description:
    "Load a local word frequency corpus, one word, a tab and a count per line, for attestation to check candidates against, resuming after the last committed batch when an earlier run was interrupted. Nothing is downloaded, and a candidate already assayed keeps its verdict until that verdict is cleared",
  name: "load-frequencies",
})
@Injectable()
export class LoadFrequenciesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorAttestCandidatesService)
    private readonly attestService: SempientorAttestCandidatesService,
  ) {
    super();
    this.logger.setContext(LoadFrequenciesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--file`, the path of the corpus to read, passed through unchanged. */
  @Option({
    description: "Path of the corpus (one word, a tab and a count per line)",
    flags: "-f, --file <path>",
    required: true,
  })
  parseFile(value: string): string {
    return value;
  }

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language of the corpus, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Loads the corpus and logs the lines read, rows written, lines skipped and the resume point. */
  async run(
    _passedParameters: string[],
    { file, language }: LoadFrequenciesCommandOptions,
  ): Promise<void> {
    const summary = await this.attestService.loadFrequenciesFile({
      language,
      path: file,
    });

    this.logger.log("📚 Loaded the frequency corpus", undefined, {
      ...summary,
    });
  }
}
