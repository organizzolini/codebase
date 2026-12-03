import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { SemanticGraphService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { GenerationFailedError } from "../generate/generate.constants";
import {
  describeFailedSubject,
  describeSubject,
} from "../generate/generate.utilities";
import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";
import { collectValues } from "../subject-selection/subject-selection.utilities";

import type { FailedSubject } from "../generate/generate.types";
import type { SemanticsCommandOptions } from "./semantics.types";
import type { SemanticGraphRun } from "@codebase/affirmancy-core";
import type { Subject } from "@codebase/affirmancy-db";

/**
 * Writes the semantic document of each chosen subject, one at a time, each
 * as a new `semantic` thread saved in LangGraph checkpoints. Choose with
 * `--category <slug>` or `--subject <slug>` (`<category>/<subject>` when
 * shared). A failed subject is logged; the rest run, then the command fails once.
 */
@Command({
  description:
    "Research each chosen subject and write its semantic document, one new thread per subject; choose subjects with --category and/or --subject (repeatable or comma separated), and fail, after finishing the rest, when any subject failed",
  name: "semantics",
})
@Injectable()
export class SemanticsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly preflight: PreflightService,
    private readonly selection: SubjectSelectionService,
    private readonly semanticGraph: SemanticGraphService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(SemanticsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Writes the semantic document for one subject and logs the result; the
   * failure when it failed.
   */
  private async writeFor(subject: Subject): Promise<FailedSubject | undefined> {
    const description = describeSubject(subject);

    this.logger.info(`🌱 Researching ${description}`);

    try {
      const { threadId, tokenUsage }: SemanticGraphRun =
        await this.semanticGraph.run(subject.id);
      const { inputTokens, outputTokens, totalTokens } = tokenUsage;

      this.logger.info(
        `✅ Wrote semantic document for ${description}: thread ${threadId}, ${totalTokens} tokens (${inputTokens} input, ${outputTokens} output)`,
        undefined,
        {
          subject: `${subject.category.slug}/${subject.slug}`,
          threadId,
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
      "Slug of a subject category: write for each of its subjects (repeatable, or comma separated)",
    flags: "-c, --category <slug>",
  })
  parseCategory(value: string, previous?: readonly string[]): string[] {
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
   * writes each document in turn.
   */
  async run(
    _passedParameters: string[],
    options: SemanticsCommandOptions,
  ): Promise<void> {
    const subjects = await this.selection.select({
      categorySlugs: options.category ?? [],
      subjectSlugs: options.subject ?? [],
    });

    this.preflight.requireInferenceSettings();
    await this.preflight.requireSearxng();

    const failures: FailedSubject[] = [];

    for (const subject of subjects) {
      const failure = await this.writeFor(subject);

      if (failure !== undefined) {
        failures.push(failure);
      }
    }

    if (failures.length > 0) {
      throw new GenerationFailedError(failures, subjects.length);
    }
  }
}
