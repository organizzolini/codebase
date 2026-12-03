import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { AffirmationGraphService } from "@codebase/affirmancy-core";
import { LoggerService } from "@codebase/observability";

import { PreflightService } from "../preflight/preflight.service";
import { SubjectSelectionService } from "../subject-selection/subject-selection.service";
import { collectValues } from "../subject-selection/subject-selection.utilities";

import { GenerationFailedError } from "./generate-affirmations.constants";
import {
  describeFailedSubject,
  describeSubject,
  summarizeResult,
} from "./generate-affirmations.utilities";

import type { SelectedSubject } from "../subject-selection/subject-selection.types";
import type {
  FailedSubject,
  GenerateAffirmationsCommandOptions,
} from "./generate-affirmations.types";

/**
 * Researches each chosen subject and writes validated affirmations, one at a
 * time, each as a new thread saved in LangGraph checkpoints. Choose with
 * `--type <type>` or `--subject <slug>` (`<type>/<subject>` when
 * shared). A failed subject is logged; the rest run, then the command fails once.
 */
@Command({
  description:
    "Research each chosen subject and write validated affirmations for every grammar, one new thread per subject; choose subjects with --type and/or --subject (repeatable or comma separated), and fail, after finishing the rest, when any subject failed",
  name: "generate-affirmations",
})
@Injectable()
export class GenerateAffirmationsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly affirmationGraph: AffirmationGraphService,
    private readonly preflight: PreflightService,
    private readonly selection: SubjectSelectionService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GenerateAffirmationsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Generates for one subject and logs the result; the failure when it failed. */
  private async generateFor(
    subject: SelectedSubject,
    grammarIds: readonly string[] | undefined,
  ): Promise<FailedSubject | undefined> {
    const description = describeSubject(subject);

    this.logger.info(`🌱 Generating for ${description}`);

    try {
      const result = await this.affirmationGraph.run(
        subject,
        grammarIds === undefined ? {} : { grammarIds },
      );
      const { exhaustedGrammars, keptAffirmations } = summarizeResult(result);
      const { inputTokens, outputTokens, totalTokens } = result.tokenUsage;
      const exhausted =
        exhaustedGrammars === 0
          ? ""
          : `, ${exhaustedGrammars} ${exhaustedGrammars === 1 ? "grammar" : "grammars"} exhausted`;

      this.logger.info(
        `✅ Generated ${description}: thread ${result.threadId}, ${keptAffirmations} affirmations kept${exhausted}, ${totalTokens} tokens (${inputTokens} input, ${outputTokens} output)`,
        undefined,
        {
          exhaustedGrammars,
          keptAffirmations,
          subject: `${subject.subjectType}/${subject.slug}`,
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

  /** Collects `--grammar`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Id of a grammar to write for; every grammar when absent (repeatable, or comma separated)",
    flags: "--grammar <id>",
  })
  parseGrammar(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /** Collects `--subject`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Slug of one subject, as <type>/<subject> when other types share it (repeatable, or comma separated)",
    flags: "-s, --subject <slug>",
  })
  parseSubject(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /** Collects `--type`, which may repeat or hold a comma list. */
  @Option({
    description:
      "Subject type: generate for each of its subjects (repeatable, or comma separated)",
    flags: "-t, --type <type>",
  })
  parseType(value: string, previous?: readonly string[]): string[] {
    return collectValues(value, previous);
  }

  /**
   * Chooses subjects, checks the OpenRouter settings and SearxNG once, then
   * generates for each in turn.
   */
  async run(
    _passedParameters: string[],
    options: GenerateAffirmationsCommandOptions,
  ): Promise<void> {
    const subjects = await this.selection.select({
      subjectSlugs: options.subject ?? [],
      typeNames: options.type ?? [],
    });

    this.preflight.requireInferenceSettings();
    await this.preflight.requireSearxng();

    const failures: FailedSubject[] = [];

    for (const subject of subjects) {
      const failure = await this.generateFor(subject, options.grammar);

      if (failure !== undefined) {
        failures.push(failure);
      }
    }

    if (failures.length > 0) {
      throw new GenerationFailedError(failures, subjects.length);
    }
  }
}
