import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  InferenceMissError,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../../../model/model.constants";
import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../block-meaning/block-meaning.constants";
import { BlockMeaningService } from "../block-meaning/block-meaning.service";
import { CoinageConflictError } from "../record-coinages/record-coinages.constants";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import {
  AWAITING_SQL,
  DecisionChangedError,
  DEFINE_INSTRUCTIONS,
  DEFINE_TIER,
  defineCoinagesInputSchema,
  definitionEntrySchema,
  definitionsSchema,
  ECHO_WORDS,
  FAILURE_REASONS,
  MAX_DEFINITION_LENGTH,
  SET_DECISION_DEFINITION_SQL,
} from "./define-coinages.constants";

import type { Model } from "../../../model/model.types";
import type { PartRow } from "../block-meaning/block-meaning.types";
import type {
  AwaitingCandidate,
  CheckedDefinition,
  DefineCoinagesInput,
  DefineCoinagesSummary,
  DefineRun,
  Described,
} from "./define-coinages.types";
import type { z } from "zod";

/**
 * Writes a definition for each approved candidate that lacks one, from how it
 * is composed, and records the coinage and the decision's definition in one
 * transaction. A person's definition is never touched; a spent quota ends the run.
 */
@Injectable()
export class DefineCoinagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly coinages: RecordCoinagesService,
    @Inject(MODEL) private readonly model: Model,
    private readonly blockMeaning: BlockMeaningService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sends one group to the writer and records what its reply holds, adding to the run. */
  private async defineGroup(
    group: readonly Described[],
    run: DefineRun,
  ): Promise<void> {
    const reply = await this.reply(group);

    run.requests += 1;

    const named =
      reply === undefined
        ? undefined
        : this.interpretReply(reply, group.length);

    for (const [index, candidate] of group.entries()) {
      const reason =
        named === undefined
          ? FAILURE_REASONS.badReply
          : await this.recordOne(candidate, named[index]);

      if (reason === undefined) {
        run.written += 1;
      } else {
        run.failed.push({
          candidateId: candidate.id,
          form: candidate.form,
          reason,
        });
      }
    }
  }

  /** Describes each candidate from its parts, in the order given. */
  private async describe(
    candidates: readonly AwaitingCandidate[],
  ): Promise<Described[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      candidates.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return this.blockMeaning
      .groupDescriptions(candidates, rows)
      .map(({ candidateId, description, form }) => ({
        description,
        form,
        id: candidateId,
      }));
  }

  /** The sentences of the instructions as lower-case words, those long enough to be recognised. */
  private instructionSentences(): string[] {
    return DEFINE_INSTRUCTIONS.split(/[.\n]/u)
      .map((sentence) => this.words(sentence).join(" "))
      .filter((sentence) => this.words(sentence).length >= ECHO_WORDS);
  }

  /** The text on one line with its whitespace collapsed, trimmed. */
  private oneLine(text: string): string {
    return text.replaceAll(/\s+/gu, " ").trim();
  }

  /** The text on one line with no angle brackets, so it cannot open or close a tag. */
  private plain(text: string): string {
    return this.oneLine(text.replaceAll(/[<>]/gu, ""));
  }

  /** Records one candidate's coinage and decision definition together; the reason it was not, or undefined. */
  private async recordOne(
    candidate: Described,
    text: string | undefined,
  ): Promise<string | undefined> {
    if (text === undefined) return FAILURE_REASONS.missing;

    const checked = this.checkDefinition(text);

    if ("reason" in checked) return checked.reason;

    try {
      await this.dataSource.transaction(async (manager) => {
        await this.coinages.recordCoinage(
          { candidateId: candidate.id, definition: checked.definition },
          manager,
        );

        const updated = await manager.query<unknown[]>(
          SET_DECISION_DEFINITION_SQL,
          [candidate.id, checked.definition],
        );

        // Rolls the coinage back: a person's definition got there first.
        if (updated.length === 0) throw new DecisionChangedError(candidate.id);
      });
    } catch (error) {
      if (error instanceof DecisionChangedError) return FAILURE_REASONS.changed;

      if (error instanceof CoinageConflictError)
        return FAILURE_REASONS.conflict;

      throw error;
    }

    return undefined;
  }

  /** The writer's structured reply to a group, or nothing when it fits no schema; other errors surface. */
  private async reply(
    group: readonly Described[],
  ): Promise<undefined | z.output<typeof definitionsSchema>> {
    try {
      const { output } = await this.model.generateStructured(
        DEFINE_TIER,
        definitionsSchema,
        this.definitionPrompt(group),
      );

      return output;
    } catch (error) {
      if (error instanceof ZodError || error instanceof InferenceMissError) {
        return undefined;
      }

      throw error;
    }
  }

  /** The lower-case words of a text, without punctuation. */
  private words(text: string): string[] {
    return text
      .toLowerCase()
      .split(/[^\p{L}\p{N}']+/u)
      .filter((word) => word !== "");
  }

  // 🌎 Public Methods

  /** A reply's text as one trimmed line, or the reason it cannot be a definition. */
  checkDefinition(text: string): CheckedDefinition {
    const definition = this.oneLine(text);

    if (definition === "") return { reason: FAILURE_REASONS.empty };

    if (definition.length > MAX_DEFINITION_LENGTH) {
      return { reason: FAILURE_REASONS.tooLong };
    }

    if (/[<>]/u.test(definition)) return { reason: FAILURE_REASONS.markup };

    if (this.echoesInstructions(definition))
      return { reason: FAILURE_REASONS.echo };

    return { definition };
  }

  /** Writes definitions for approved candidates in fixed-size groups, recording each group before the next request. */
  async defineCoinages(
    input: DefineCoinagesInput,
  ): Promise<DefineCoinagesSummary> {
    const { batchSize, limit, surveyId } =
      defineCoinagesInputSchema.parse(input);
    const awaiting = await this.dataSource.query<AwaitingCandidate[]>(
      AWAITING_SQL,
      [surveyId ?? null, limit],
    );
    const described = await this.describe(awaiting);
    const run: DefineRun = {
      failed: [],
      quotaExhausted: false,
      requests: 0,
      written: 0,
    };

    try {
      for (const group of this.blockMeaning.chunk(described, batchSize)) {
        await this.defineGroup(group, run);
      }
    } catch (error) {
      // A spent quota ends the run; the groups already recorded stay recorded.
      if (!(error instanceof DailyQuotaExhaustedError)) throw error;

      run.quotaExhausted = true;
    }

    return {
      failed: run.failed,
      model: this.model.generationModel,
      quotaExhausted: run.quotaExhausted,
      requests: run.requests,
      taken: awaiting.length,
      unattempted: awaiting.length - run.written - run.failed.length,
      version: this.model.generationVersion,
      written: run.written,
    };
  }

  /** The request for one group: the instructions, then each candidate in its own numbered tag. */
  definitionPrompt(group: readonly Described[]): string {
    return [
      DEFINE_INSTRUCTIONS,
      ...group.map(
        ({ description, form }, index) =>
          `<candidate n="${index + 1}">\n${this.plain(form)}\nParts: ${this.plain(description)}\n</candidate>`,
      ),
    ].join("\n\n");
  }

  /** Whether the text repeats a stretch of the instructions, or is one. */
  echoesInstructions(text: string): boolean {
    const spoken = this.words(text).join(" ");

    return this.instructionSentences().some(
      (sentence) =>
        spoken.includes(sentence) ||
        (this.words(spoken).length >= ECHO_WORDS && sentence.includes(spoken)),
    );
  }

  /** Each position's first definition in the reply; a position it does not name stays undefined. */
  interpretReply(
    output: z.output<typeof definitionsSchema>,
    size: number,
  ): (string | undefined)[] {
    const named = Array.from(
      { length: size },
      (): string | undefined => undefined,
    );

    for (const entry of output.definitions) {
      const parsed = definitionEntrySchema.safeParse(entry);
      // An entry that does not fit names position -1, which no group has.
      const { candidate, definition } = parsed.success
        ? parsed.data
        : { candidate: 0, definition: "" };
      const index = candidate - 1;

      if (index >= 0 && index < size && named[index] === undefined) {
        named[index] = definition;
      }
    }

    return named;
  }
}
