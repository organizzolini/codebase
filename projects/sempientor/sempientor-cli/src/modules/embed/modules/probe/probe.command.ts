import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SempientorProbeExpressionsService,
  SempientorProbePointsService,
} from "@codebase/sempientor-core";

import type { ProbeCommandOptions } from "./probe.types";

/**
 * Probes a point named by attested senses and logs the senses nearest it, ranked
 * with their cosine distances. It only reads; nothing is recorded.
 */
@Command({
  arguments: "<expression...>",
  description:
    "Probe a named point between attested meanings and log its nearest senses with their cosine distances. The expression is senses joined by + and -, each an id or lemma[#pos][#position] and optionally weighted as 0.5*sense (quote it in a shell): `a + b` is the midpoint of two senses, `a - b + c` an analogy. A sense that is not embedded is refused; run `embed` first. Reads only, calls no model but needs OPENROUTER_EMBEDDING_MODEL to match the one that embedded the senses; the nearest senses are approximate; leaves out the operands unless --include-operands",
  name: "probe",
})
@Injectable()
export class ProbeCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly probeExpressionsService: SempientorProbeExpressionsService,
    private readonly logger: LoggerService,
    @Inject(SempientorProbePointsService)
    private readonly probeService: SempientorProbePointsService,
  ) {
    super();
    this.logger.setContext(ProbeCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--include-operands`, a flag. */
  @Option({
    description: "Let the operand senses appear among the matches",
    flags: "-i, --include-operands",
  })
  parseIncludeOperands(): boolean {
    return true;
  }

  /** Parses `--limit`, the number of matches wanted. */
  @Option({
    description: "Nearest senses to list, 10 by default and at most 50",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new Error(`--limit needs a whole number, not "${value}".`);
    }

    return Number(value);
  }

  /** Probes the point the expression names and logs its nearest senses. */
  async run(
    passedParameters: string[],
    { includeOperands, limit }: ProbeCommandOptions,
  ): Promise<void> {
    const matches = await this.probeService.probe({
      count: limit,
      includeOperands,
      operands:
        this.probeExpressionsService.parseProbeExpression(passedParameters),
    });

    this.logger.log("🧭 Probed the point", undefined, {
      nearest: matches.map(({ distance, ...rest }, index) => ({
        distance: Number(distance.toFixed(4)),
        rank: index + 1,
        ...rest,
      })),
    });
  }
}
