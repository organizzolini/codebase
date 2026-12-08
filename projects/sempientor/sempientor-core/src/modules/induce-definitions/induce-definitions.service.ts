import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  InferenceMissError,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../model/model.constants";

import {
  DEFINED_SENSES_SQL,
  definitionOutputSchema,
  definitionSchema,
  FAILURE_REASONS,
  induceDefinitionsInputSchema,
  MAX_GLOSSES_PER_WORD,
  PENDING_SENSES_SQL,
  SENSE_WORDS_SQL,
  WORD_GLOSSES_SQL,
} from "./induce-definitions.constants";
import {
  definitionPrompt,
  inducedVersion,
  shortenGloss,
} from "./induce-definitions.utilities";

import type { Model } from "../model/model.types";
import type {
  AffixEvidence,
  CheckedInduceDefinitionsInput,
  InduceDefinitionsInput,
  InduceDefinitionsSummary,
  InductionFailure,
  PendingMorphemeSense,
} from "./induce-definitions.types";

/**
 * Writes a definition for each affix sense from the attested words that bear it
 * and their dictionary glosses, and records the model and implementation that
 * wrote it. A sense that has a definition is left alone unless forced.
 */
@Injectable()
export class InduceDefinitionsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    @Inject(MODEL) private readonly model: Model,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Asks the model for the definition; the reason when the answer is unusable. */
  private async ask(
    prompt: string,
  ): Promise<{ definition: string } | { reason: string }> {
    try {
      const { output } = await this.model.generateStructured(
        "analytical",
        definitionOutputSchema,
        prompt,
      );
      const checked = definitionSchema.safeParse(output.definition);

      return checked.success
        ? { definition: checked.data }
        : { reason: checked.error.issues[0]?.message ?? "Invalid definition" };
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return { reason: FAILURE_REASONS.badResponse };
      }

      throw error;
    }
  }

  /** How many matching senses already have a definition. */
  private async countDefined({
    form,
    kind,
    language,
  }: CheckedInduceDefinitionsInput): Promise<number> {
    const rows = await this.dataSource.query<{ count: string }[]>(
      DEFINED_SENSES_SQL,
      [language, form ?? null, kind ?? null],
    );

    return Number(rows[0]?.count);
  }

  /** The sense's affix, and up to `exampleWords` of its words with shortened glosses. */
  private async evidenceOf(
    sense: PendingMorphemeSense,
    exampleWords: number,
  ): Promise<AffixEvidence> {
    const rows = await this.dataSource.query<
      {
        id: string;
        lemma: string;
        partOfSpeech: string;
        totalWords: string;
      }[]
    >(SENSE_WORDS_SQL, [sense.id, exampleWords]);
    const glosses = await this.dataSource.query<
      { gloss: string; wordId: string }[]
    >(WORD_GLOSSES_SQL, [rows.map(({ id }) => id)]);

    return {
      form: sense.form,
      kind: sense.kind,
      totalWords: Number(rows[0]?.totalWords ?? 0),
      words: rows.map(({ id, lemma, partOfSpeech }) => ({
        glosses: glosses
          .filter(({ wordId }) => wordId === id)
          .slice(0, MAX_GLOSSES_PER_WORD)
          .map(({ gloss }) => shortenGloss(gloss)),
        lemma,
        partOfSpeech,
      })),
    };
  }

  /** The senses to define, in affix and position order. */
  private async findPending({
    force,
    form,
    kind,
    language,
    limit,
  }: CheckedInduceDefinitionsInput): Promise<PendingMorphemeSense[]> {
    return this.dataSource.query<PendingMorphemeSense[]>(PENDING_SENSES_SQL, [
      language,
      form ?? null,
      kind ?? null,
      force,
      limit ?? null,
    ]);
  }

  /** Defines one sense: its failure, `unchanged` if the write found it gone or defined, else `written`. */
  private async induce(
    sense: PendingMorphemeSense,
    { exampleWords, force }: CheckedInduceDefinitionsInput,
  ): Promise<"unchanged" | "written" | InductionFailure> {
    const { form, id, kind, position } = sense;
    const evidence = await this.evidenceOf(sense, exampleWords);
    const outcome =
      evidence.words.length === 0
        ? { reason: FAILURE_REASONS.noWords }
        : await this.ask(definitionPrompt(evidence));

    if ("reason" in outcome) {
      return { form, kind, position, reason: outcome.reason, senseId: id };
    }

    return (await this.write(id, outcome.definition, force))
      ? "written"
      : "unchanged";
  }

  /** Defines the senses in order; stops at a spent quota and reports it. */
  private async induceAll(
    pending: PendingMorphemeSense[],
    checked: CheckedInduceDefinitionsInput,
  ): Promise<
    Pick<
      InduceDefinitionsSummary,
      "failures" | "induced" | "quotaExhausted" | "skipped"
    >
  > {
    const failures: InductionFailure[] = [];
    let induced = 0;
    let skipped = 0;

    for (const sense of pending) {
      try {
        const outcome = await this.induce(sense, checked);

        if (outcome === "written") {
          induced += 1;
        } else if (outcome === "unchanged") {
          skipped += 1;
        } else {
          failures.push(outcome);
        }
      } catch (error) {
        if (error instanceof DailyQuotaExhaustedError) {
          return { failures, induced, quotaExhausted: true, skipped };
        }

        throw error;
      }
    }

    return { failures, induced, quotaExhausted: false, skipped };
  }

  /** Stores the definition and what produced it; false if the sense is gone or already defined. */
  private async write(
    senseId: string,
    definition: string,
    force: boolean,
  ): Promise<boolean> {
    const result = await this.dataSource.query<[{ id: string }[], number]>(
      `update morpheme_senses
          set definition = $2, induced_model = $3, induced_version = $4,
              updated_at = now()
        where id = $1 and ($5::boolean or definition is null)
        returning id`,
      [
        senseId,
        definition,
        this.model.generationModel,
        inducedVersion(this.model.generationVersion),
        force,
      ],
    );

    return result[0].length > 0;
  }

  // 🌎 Public Methods

  /**
   * Defines each pending sense, writing each at once. A spent quota ends the
   * run; unusable answers are reported, never stored.
   */
  async induceDefinitions(
    input: InduceDefinitionsInput = {},
  ): Promise<InduceDefinitionsSummary> {
    const checked = induceDefinitionsInputSchema.parse(input);
    const pending = await this.findPending(checked);
    const skipped = checked.force ? 0 : await this.countDefined(checked);
    const progress = await this.induceAll(pending, checked);

    return {
      ...progress,
      model: pending.length > 0 ? this.model.generationModel : null,
      skipped: skipped + progress.skipped,
      version:
        pending.length > 0
          ? inducedVersion(this.model.generationVersion)
          : null,
    };
  }
}
