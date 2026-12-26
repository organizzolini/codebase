import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SempientorPlaceAxesService,
  SempientorProbeExpressionsService,
  SempientorReduceDomainService,
} from "@codebase/sempientor-core";

import type { ReduceCommandOptions } from "./reduce.types";

/**
 * Reduces the senses nearest a seed to named axes and logs each axis's summary
 * and the first points with their coordinates. It only reads; nothing is recorded.
 */
@Command({
  arguments: "<seed...>",
  description:
    "Place the senses nearest a seed on 2 to 5 named axes. The seed is a probe expression (senses joined by + and -, each an id or lemma[#pos][#position]); each --axis is `name=positive vs negative`, the poles probe expressions too, and a sense's coordinate is its cosine along the axis in pole units, so the poles sit at +1 and -1 and close poles widen the range. The domain is the nearest senses, 300 by default and at most 1000, optionally of one --part-of-speech applied inside the search; the nearest are approximate. Reads only, calls no model but needs OPENROUTER_EMBEDDING_MODEL to match the one that embedded the senses",
  name: "reduce",
})
@Injectable()
export class ReduceCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly placeAxesService: SempientorPlaceAxesService,
    private readonly probeExpressionsService: SempientorProbeExpressionsService,
    private readonly logger: LoggerService,
    @Inject(SempientorReduceDomainService)
    private readonly reduceService: SempientorReduceDomainService,
  ) {
    super();
    this.logger.setContext(ReduceCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A coordinate rounded to three decimals. */
  private round(value: number): number {
    return Number(value.toFixed(3));
  }

  /** A whole number option, or an error naming the flag. */
  private wholeNumber(flag: string, value: string): number {
    if (!/^\d+$/.test(value)) {
      throw new Error(`${flag} needs a whole number, not "${value}".`);
    }

    return Number(value);
  }

  // 🌎 Public Methods

  /** Collects `--axis`, which repeats: `name=positive vs negative`. */
  @Option({
    description:
      "An axis as `name=positive vs negative`, each pole a probe expression; repeat 2 to 5 times",
    flags: "-a, --axis <axis>",
  })
  parseAxis(value: string, previous?: readonly string[]): string[] {
    return [...(previous ?? []), value];
  }

  /** Parses `--limit`, the number of points to list. */
  @Option({
    description: "Points to list, 20 by default, nearest the seed first",
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    return this.wholeNumber("--limit", value);
  }

  /** Parses `--part-of-speech`, to keep the domain to one. */
  @Option({
    description: "Keep only senses of this part of speech, such as noun",
    flags: "-p, --part-of-speech <partOfSpeech>",
  })
  parsePartOfSpeech(value: string): string {
    return value;
  }

  /** Parses `--size`, the most senses in the domain. */
  @Option({
    description: "Senses in the domain, 300 by default and at most 1000",
    flags: "-s, --size <count>",
  })
  parseSize(value: string): number {
    return this.wholeNumber("--size", value);
  }

  /** Reduces the domain around the seed and logs the axes and the first points. */
  async run(
    passedParameters: string[],
    { axis = [], limit = 20, partOfSpeech, size }: ReduceCommandOptions,
  ): Promise<void> {
    const { axes, points } = await this.reduceService.reduceDomain({
      axes: axis.map((text) => this.placeAxesService.parseAxis(text)),
      partOfSpeech,
      seeds:
        this.probeExpressionsService.parseProbeExpression(passedParameters),
      size,
    });

    this.logger.log("📐 Reduced the domain", undefined, {
      axes: axes.map((reduced) => ({
        maximum: this.round(reduced.maximum),
        mean: this.round(reduced.mean),
        minimum: this.round(reduced.minimum),
        name: reduced.name,
        poleDistance: this.round(reduced.poleDistance),
        spread: this.round(reduced.spread),
      })),
      domainSize: points.length,
      points: points.slice(0, limit).map((point, index) => ({
        coordinates: Object.fromEntries(
          axes.map(({ name }, axisIndex) => [
            name,
            this.round(Number(point.coordinates[axisIndex])),
          ]),
        ),
        gloss: point.gloss,
        lemma: point.lemma,
        partOfSpeech: point.partOfSpeech,
        rank: index + 1,
        senseId: point.senseId,
      })),
    });
  }
}
