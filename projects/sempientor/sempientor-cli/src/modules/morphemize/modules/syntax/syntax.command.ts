import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import {
  SEMPIENTOR_SYNTAX_FORMATS,
  SEMPIENTOR_SYNTAX_MAXIMUM_LIMIT,
  SempientorRenderSyntaxService,
  SempientorSyntaxService,
} from "@codebase/sempientor-core";

import type { SyntaxCommandOptions } from "./syntax.types";

/**
 * Prints candidate words for a meaning: the morphemes whose senses lie nearest
 * it, composed, screened and ranked, with a model's commentary, as Markdown or
 * JSON on standard output. It reads the database and calls the models.
 */
@Command({
  arguments: "<description...>",
  description: `Suggest words for a meaning. The description, typed as words, is embedded, matched to the root and affix morphemes whose senses lie nearest it, composed into candidate words, screened for an existing word of the same spelling or meaning, ranked, and the best are given a rationale and commentary. Each candidate is ranked by its fit to the description times the score of its stored reading, and the results are kept varied: at most two of one base word or affix sense unless too few remain. A candidate that breaks English spelling is always hidden, and one that is an existing word with no new sense is hidden unless --include-dictionary keeps it, marked. A candidate another word's meaning blocks is dropped and named. It needs OPENROUTER_API_KEY, OPENROUTER_EMBEDDING_MODEL (the model that embedded the senses) and OPENROUTER_MODEL; the typed description and the glosses of the candidates' parts are sent to a hosted model (OpenRouter), unlike the commands that call none. Prints Markdown, or with --format json every field, on standard output. Exits zero for any answer, including no candidate, a model that failed or ran out of quota part way, which the output states; a bad flag, a missing model variable and a failure that is not the model's exit non-zero. It only reads the database, apart from one graph thread per query in the checkpoint tables, which it never resumes. Run ingest, morphemize, discover-affixes, embed and induce first`,
  name: "syntax",
})
@Injectable()
export class SyntaxCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly renderSyntaxService: SempientorRenderSyntaxService,
    private readonly logger: LoggerService,
    @Inject(SempientorSyntaxService)
    private readonly syntaxService: SempientorSyntaxService,
  ) {
    super();
    this.logger.setContext(SyntaxCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--format`, which must be one of the formats. */
  @Option({
    description: `The output: ${SEMPIENTOR_SYNTAX_FORMATS.join(" or ")}, ${SEMPIENTOR_SYNTAX_FORMATS[0]} by default`,
    flags: "-f, --format <format>",
  })
  parseFormat(value: string): SyntaxCommandOptions["format"] {
    const format = SEMPIENTOR_SYNTAX_FORMATS.find((known) => known === value);

    if (format === undefined) {
      throw new Error(
        `--format must be ${SEMPIENTOR_SYNTAX_FORMATS.join(" or ")}, not "${value}".`,
      );
    }

    return format;
  }

  /** Parses `--include-dictionary`, a flag, off by default. */
  @Option({
    description:
      "Keep existing words in the ranking, marked as such; by default only gaps and new senses of existing words are shown",
    flags: "--include-dictionary",
  })
  parseIncludeDictionary(): true {
    return true;
  }

  /** Parses `--language`, passed through unchanged. */
  @Option({
    description: "The language of the description, en by default",
    flags: "-l, --language <code>",
  })
  parseLanguage(value: string): string {
    return value;
  }

  /** Parses `--limit`, the number of candidates to show. */
  @Option({
    description: `Candidates to show and comment on, 5 by default and at most ${String(SEMPIENTOR_SYNTAX_MAXIMUM_LIMIT)}`,
    flags: "-n, --limit <count>",
  })
  parseLimit(value: string): number {
    const limit = /^\d+$/u.test(value) ? Number(value) : 0;

    if (limit < 1 || limit > SEMPIENTOR_SYNTAX_MAXIMUM_LIMIT) {
      throw new Error(
        `--limit needs a whole number from 1 to ${String(SEMPIENTOR_SYNTAX_MAXIMUM_LIMIT)}, not "${value}".`,
      );
    }

    return limit;
  }

  /** Reads the description, joined from its words, and prints the answer in the format. */
  async run(
    passedParameters: string[],
    {
      format = "markdown",
      includeDictionary,
      language,
      limit,
    }: SyntaxCommandOptions,
  ): Promise<void> {
    const description = passedParameters.join(" ");

    this.logger.debug("🪄 Coining words", undefined, { format, limit });

    const result = await this.syntaxService.syntax({
      description,
      includeDictionary,
      language,
      limit,
    });

    process.stdout.write(
      `${this.renderSyntaxService.renderSyntax(result, format)}\n`,
    );
  }
}
