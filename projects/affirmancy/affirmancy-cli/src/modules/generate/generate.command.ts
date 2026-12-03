import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { AffirmationGraphService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";
import { collectValues } from "../subject-selection/subject-selection.utilities";

import { GenerationFailedError } from "./generate.constants";
import {
  describeFailedSubject,
  describeSubject,
  summarizeResult,
} from "./generate.utilities";

import type { FailedSubject, GenerateCommandOptions } from "./generate.types";
import type { Subject } from "@codebase/affirmancy-db";

/**
 * Researches each chosen subject and writes validated affirmations, one at a
 * time, each as a new thread saved in LangGraph checkpoints. Choose with
 * `--category <slug>` or `--subject <slug>` (`<category>/<subject>` when
 * shared). A failed subject is logged; the rest run, then the command fails once.
 */
@Command({
  description:
    "Research each chosen subject and write validated affirmations for every grammatical combination, one new thread per subject; choose subjects with --category and/or --subject (repeatable or comma separated), and fail, after finishing the rest, when any subject failed",
  name: "generate",
})
@Injectable()
export class GenerateCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly affirmationGraph: AffirmationGraphService,
    private readonly preflight: PreflightService,
    private readonly selection: SubjectSelectionService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GenerateCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Generates for one subject and logs the result; the failure when it failed. */
  private async generateFor(
    subject: Subject,
    combinationIds: readonly string[] | undefined,
  ): Promise<FailedSubject | undefined> {
    const description = describeSubject(subject);

    this.logger.info(`🌱 Generating for ${description}`);

    try {
      const result = await this.affirmationGraph.run(
        subject.id,
        combinationIds === undefined ? {} : { combinationIds },
      );
      const { exhaustedCombinations, keptAffirmations } =
        summarizeResult(result);
      const { inputTokens, outputTokens, totalTokens } = result.tokenUsage;
      const exhausted =
        exhaustedCombinations === 0
          ? ""
          : `, ${exhaustedCombinations} ${exhaustedCombinations === 1 ? "combination" : "combinations"} exhausted`;

      this.logger.info(
        `✅ Generated ${description}: thread ${result.threadId}, ${keptAffirmations} affirmations kept${exhausted}, ${totalTokens} tokens (${inputTokens} input, ${outputTokens} output)`,
        undefined,
        {
          exhaustedCombinations,
          keptAffirmations,
          subject: `${subject.category.slug}/${subject.slug}`,
          threadId: result.threadId,
          totalTokens,
        },
      );

      return undefined;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const failure = describeFailedSubject(subject, error);

      this.logger.error(
        `❌ Failed ${description}: ${message}`,
        undefined,
        failure.threadId === undefined
          ? undefined
          : { threadId: failure.threadId },
      );

      return failure;
    }
  }

  // 🌎 Public Methods

  /** Collects `--category`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Slug of a subject category: generate for each of its subjects (repeatable, or comma separated)",
    flags: "-c, --category <slug>",
  })
  parseCategory(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /** Collects `--combination`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Id of a grammatical combination to write for; every combination when absent (repeatable, or comma separated)",
    flags: "--combination <id>",
  })
  parseCombination(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /** Collects `--subject`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Slug of one subject, as <category>/<subject> when other categories share it (repeatable, or comma separated)",
    flags: "-s, --subject <slug>",
  })
  parseSubject(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /**
   * Chooses subjects, checks the OpenRouter settings and SearxNG once, then
   * generates for each in turn.
   */
  async run(
    _passedParameters: string[],
    options: GenerateCommandOptions,
  ): Promise<void> {
    const subjects = await this.selection.select({
      categorySlugs: options.category ?? [],
      subjectSlugs: options.subject ?? [],
    });

    this.preflight.requireInferenceSettings();
    await this.preflight.requireSearxng();

    const failures: FailedSubject[] = [];

    for (const subject of subjects) {
      const failure = await this.generateFor(subject, options.combination);

      if (failure !== undefined) {
        failures.push(failure);
      }
    }

    if (failures.length > 0) {
      throw new GenerationFailedError(failures, subjects.length);
    }
  }
}
