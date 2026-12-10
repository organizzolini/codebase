import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  parseSempientorProbeExpression,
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
    "Probe a named point between attested meanings and log its nearest senses with their cosine distances. The expression is sense ids joined by + and -, each optionally weighted as 0.5*id: `a + b` is the midpoint of two senses, `a - b + c` an analogy. A sense that is not embedded is refused; run `embed-senses` first. Reads only, calls no model, and leaves out the operands unless --include-operands",
  name: "probe",
})
@Injectable()
export class ProbeCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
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
    return Number.parseInt(value, 10);
  }

  /** Probes the point the expression names and logs its nearest senses. */
  async run(
    passedParameters: string[],
    { includeOperands, limit }: ProbeCommandOptions,
  ): Promise<void> {
    const matches = await this.probeService.probe({
      count: limit,
      includeOperands,
      operands: parseSempientorProbeExpression(passedParameters),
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
