import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { SemanticGraphService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { GenerationFailedError } from "../generate/generate.constants";
import { describeSubject } from "../generate/generate.utilities";
import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";
import { collectValues } from "../subject-selection/subject-selection.utilities";

import type { SemanticsCommandOptions } from "./semantics.types";
import type { SemanticGraphRun } from "@codebase/affirmancy-core";
import type { Subject } from "@codebase/affirmancy-db";

/**
 * Writes the semantic document of each chosen subject, one subject after
 * another, each under a new run of kind `semantic`.
 *
 * - **`semantics --category <slug>`** every subject of the category, in order.
 * - **`semantics --subject <slug>`** one subject; `<category>/<subject>` when the slug is shared.
 *
 * A subject that fails is stored on its run and logged; the rest still run,
 * and the command then fails once, so the exit code is non-zero.
 */
@Command({
  description:
    "Research each chosen subject and write its semantic document, one new run per subject; choose subjects with --category and/or --subject (repeatable or comma separated), and fail, after finishing the rest, when any subject failed",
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
   * Writes the semantic document for one subject and logs its run and the
   * tokens it used, or why it failed; `false` when it failed, the graph
   * having stored that on its run.
   */
  private async writeFor(subject: Subject): Promise<boolean> {
    const description = describeSubject(subject);

    this.logger.info(`🌱 Researching ${description}`);

    try {
      const { runId, tokenUsage }: SemanticGraphRun =
        await this.semanticGraph.run(subject.id);
      const { inputTokens, outputTokens, totalTokens } = tokenUsage;

      this.logger.info(
        `✅ Wrote semantic document for ${description}: run ${runId}, ${totalTokens} tokens (${inputTokens} input, ${outputTokens} output)`,
        undefined,
        {
          runId,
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
   * Chooses the subjects, then checks the OpenRouter settings and SearxNG once
   * before any run exists, then writes each subject's semantic document in
   * turn, logging its run id and tokens used.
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

    const failedSubjects: string[] = [];

    for (const subject of subjects) {
      if (!(await this.writeFor(subject))) {
        failedSubjects.push(`${subject.category.slug}/${subject.slug}`);
      }
    }

    if (failedSubjects.length > 0) {
      throw new GenerationFailedError(failedSubjects, subjects.length);
    }
  }
}
