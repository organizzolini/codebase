import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { AffirmationGraphService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";
import { collectValues } from "../subject-selection/subject-selection.utilities";

import { GenerationFailedError } from "./generate.constants";
import { describeSubject, summarizeRun } from "./generate.utilities";

import type { GenerateCommandOptions } from "./generate.types";
import type { Subject } from "@codebase/affirmancy-db";

/**
 * Researches each chosen subject and writes validated affirmations for it,
 * one subject after another, each under a new `generation_run`.
 *
 * - **`generate --category <slug>`** every subject of the category, in order.
 * - **`generate --subject <slug>`** one subject; `<category>/<subject>` when the slug is shared.
 *
 * A subject that fails is stored on its run and logged; the rest still run,
 * and the command then fails once, so the exit code is non-zero.
 */
@Command({
  description:
    "Research each chosen subject and write validated affirmations for every grammatical combination, one new run per subject; choose subjects with --category and/or --subject (repeatable or comma separated), and fail, after finishing the rest, when any subject failed",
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

  /**
   * Generates for one subject and logs what it kept and cost, or why it
   * failed; `false` when it failed, the graph having stored that on its run.
   */
  private async generateFor(
    subject: Subject,
    combinationIds: readonly string[] | undefined,
  ): Promise<boolean> {
    const description = describeSubject(subject);

    this.logger.info(`🌱 Generating for ${description}`);

    try {
      const run = await this.affirmationGraph.run(
        subject.id,
        combinationIds === undefined ? {} : { combinationIds },
      );
      const { exhaustedCombinations, keptAffirmations } = summarizeRun(run);
      const { inputTokens, outputTokens, totalTokens } = run.tokenUsage;
      const exhausted =
        exhaustedCombinations === 0
          ? ""
          : `, ${exhaustedCombinations} ${exhaustedCombinations === 1 ? "combination" : "combinations"} exhausted`;

      this.logger.info(
        `✅ Generated ${description}: run ${run.runId}, ${keptAffirmations} affirmations kept${exhausted}, ${totalTokens} tokens (${inputTokens} input, ${outputTokens} output)`,
        undefined,
        {
          exhaustedCombinations,
          keptAffirmations,
          runId: run.runId,
          subject: `${subject.category.slug}/${subject.slug}`,
          totalTokens,
        },
      );

      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);

      this.logger.error(`❌ Failed ${description}: ${message}`);

      return false;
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
   * Chooses the subjects, then checks the OpenRouter settings and SearxNG once
   * before any run exists, then generates for each subject in turn, logging
   * its run id, affirmations kept and tokens used.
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

    const failedSubjects: string[] = [];

    for (const subject of subjects) {
      if (!(await this.generateFor(subject, options.combination))) {
        failedSubjects.push(`${subject.category.slug}/${subject.slug}`);
      }
    }

    if (failedSubjects.length > 0) {
      throw new GenerationFailedError(failedSubjects, subjects.length);
    }
  }
}
