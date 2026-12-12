import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { SempientorRetrievalQualityService } from "@codebase/sempientor-core";

import type { RetrievalQualityCommandOptions } from "./retrieval-quality.types";
import type { QualityReport } from "@codebase/sempientor-core";

/**
 * Embeds a sample of senses with the configured model and logs recall and MRR
 * for exact and funnel search. It exits non-zero when the advisory gate fails,
 * so run it on demand and on a model or slice change, never in CI.
 */
@Command({
  description:
    "Judge the embedding model by retrieval: embed a frozen sample (--sample) or one derived from a lexicon snapshot (--lexicon), search it exactly and through the 1024-dimension funnel, log recall and mean reciprocal rank, and fail below MRR 0.78 or when the funnel trails exact search by more than 0.01 (an advisory gate, so not in CI)",
  name: "retrieval-quality",
})
@Injectable()
export class RetrievalQualityCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(SempientorRetrievalQualityService)
    private readonly retrievalQuality: SempientorRetrievalQualityService,
  ) {
    super();
    this.logger.setContext(RetrievalQualityCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--lexicon`, the snapshot to derive a sample from, passed through unchanged. */
  @Option({
    description: "Path of a lexicon snapshot (one JSON entry per line)",
    flags: "-l, --lexicon <path>",
  })
  parseLexicon(value: string): string {
    return value;
  }

  /** Parses `--sample`, the frozen sample file, passed through unchanged. */
  @Option({
    description: "Path of a frozen sample file",
    flags: "-s, --sample <path>",
  })
  parseSample(value: string): string {
    return value;
  }

  /** Runs the check, logs the report and throws when the gate fails. */
  async run(
    _passedParameters: string[],
    { lexicon, sample }: RetrievalQualityCommandOptions,
  ): Promise<void> {
    let report: QualityReport;

    if (sample !== undefined && lexicon === undefined) {
      report = await this.retrievalQuality.evaluateFile(sample);
    } else if (lexicon !== undefined && sample === undefined) {
      report = await this.retrievalQuality.evaluateLexicon(lexicon);
    } else {
      throw new Error("Give exactly one of --sample and --lexicon.");
    }

    this.logger.log("📏 Measured retrieval quality", undefined, { ...report });

    if (!report.gate.passed) {
      throw new Error(report.gate.failures.join(" "));
    }
  }
}
