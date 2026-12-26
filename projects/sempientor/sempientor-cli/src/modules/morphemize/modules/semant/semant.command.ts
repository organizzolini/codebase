import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SEMPIENTOR_SEMANT_FORMATS,
  SEMPIENTOR_SEMANT_MAXIMUM_READINGS,
  SempientorSelectReadingsService,
  SempientorSemantService,
} from "@codebase/sempientor-core";

import { wholeNumberSchema } from "../../../../sempientor-cli.constants";

import type { SemantCommandOptions } from "./semant.types";

/**
 * Prints what a word means: its dictionary definitions when it is attested,
 * otherwise definitions inferred from its morphemes, as Markdown or JSON on
 * standard output. It reads the database and, to infer, calls the model once.
 */
@Command({
  arguments: "<word>",
  description: `Say what a word means. The word, attested or not, is read as the morphemes the lexicon knows, each listed with its senses. An attested word answers with its dictionary definitions, with no model call, unless --no-include-dictionary forces a definition inferred from the morphemes; a word the dictionary lacks is always inferred, in one model request that needs OPENROUTER_API_KEY and OPENROUTER_MODEL, with a part of speech and commentary for each reading; when it runs, the typed word and its morpheme glosses are sent to a hosted model (OpenRouter), unlike the commands that call none, and the dictionary path sends nothing. Prints Markdown, or with --format json every field, with the model and version, on standard output. Exits zero for any answer, including a word that cannot be morphemized, a reading the model could not infer and a spent daily quota, which the output states; a bad flag, a missing model variable and a model error exit non-zero. Readings are ranked the same way on every run, --limit takes that many and --offset skips the first ones, so a word with more readings than one request explores is read in pages: --offset 3 after a default run shows the next three, and one more request is spent on each page. It reads the lexicon and records each query as a run: ingest, morphemize and induce first for the richest answer`,
  name: "semant",
})
@Injectable()
export class SemantCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly selectReadingsService: SempientorSelectReadingsService,
    private readonly logger: LoggerService,
    @Inject(SempientorSemantService)
    private readonly semantService: SempientorSemantService,
  ) {
    super();
    this.logger.setContext(SemantCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--format`, which must be one of the formats. */
  @Option({
    description: `The output: ${SEMPIENTOR_SEMANT_FORMATS.join(" or ")}, ${SEMPIENTOR_SEMANT_FORMATS[0]} by default`,
    flags: "-f, --format <format>",
  })
  parseFormat(value: string): SemantCommandOptions["format"] {
    const format = SEMPIENTOR_SEMANT_FORMATS.find((known) => known === value);

    if (format === undefined) {
      throw new Error(
        `--format must be ${SEMPIENTOR_SEMANT_FORMATS.join(" or ")}, not "${value}".`,
      );
    }

    return format;
  }

  /** Parses `--include-dictionary`, a flag, on by default. */
  @Option({
    description:
      "Answer an attested word from the dictionary, the default; --no-include-dictionary infers a definition from its morphemes instead",
    flags: "--include-dictionary",
  })
  parseIncludeDictionary(): true {
    return true;
  }

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language of the word, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Parses `--limit`, the number of readings to explore. */
  @Option({
    description: `Readings of the word to explore and infer from, 3 by default and at most ${String(SEMPIENTOR_SEMANT_MAXIMUM_READINGS)}`,
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    const limit = /^\d+$/u.test(value) ? Number(value) : 0;

    if (limit < 1 || limit > SEMPIENTOR_SEMANT_MAXIMUM_READINGS) {
      throw new Error(
        `--limit needs a whole number from 1 to ${String(SEMPIENTOR_SEMANT_MAXIMUM_READINGS)}, not "${value}".`,
      );
    }

    return limit;
  }

  /** Parses `--no-include-dictionary`, a flag that forces inference. */
  @Option({
    description: "Infer the definition even when the word is attested",
    flags: "--no-include-dictionary",
  })
  parseNoIncludeDictionary(): false {
    return false;
  }

  /** Parses `--offset`, the readings to skip. */
  @Option({
    description:
      "Readings to skip first, in the order they are ranked, so --offset 3 --limit 3 explores readings 4 to 6",
    flags: "-o, --offset <count>",
  })
  parseOffset(value: string): number {
    return wholeNumberSchema.parse(value);
  }

  /** Reads the word and prints the answer in the format. */
  async run(
    passedParameters: string[],
    {
      format = "markdown",
      includeDictionary,
      language,
      limit,
      offset,
    }: SemantCommandOptions,
  ): Promise<void> {
    const [word = ""] = passedParameters;

    this.logger.debug("🔎 Reading the word", undefined, { format, word });

    const result = await this.semantService.semant({
      includeDictionary,
      language,
      limit,
      offset,
      word,
    });

    process.stdout.write(
      `${this.selectReadingsService.renderSemant(result, format)}\n`,
    );
  }
}
