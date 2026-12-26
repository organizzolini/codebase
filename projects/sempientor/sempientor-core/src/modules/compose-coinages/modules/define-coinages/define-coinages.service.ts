import { Inject, Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { GraphRunsService, InferenceMissError } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import { MODEL } from "../../../model/model.constants";
import {
  DESCRIPTION_PARTS_SQL,
  ROOT_GLOSS_LIMIT,
} from "../../compose-coinages.constants";

import {
  AWAITING_SQL,
  DEFINE_INSTRUCTIONS,
  DEFINE_TIER,
  defineCoinagesInputSchema,
  definitionEntrySchema,
  definitionsSchema,
  ECHO_WORDS,
  FAILURE_REASONS,
  MAX_DEFINITION_LENGTH,
  SET_DEFINITION_SQL,
} from "./define-coinages.constants";
import { DescribePartsService } from "./modules/describe-parts/describe-parts.service";

import type { Model } from "../../../model/model.types";
import type { PartRow } from "../../compose-coinages.types";
import type {
  AwaitingCoinage,
  CheckedDefinition,
  DefineCoinagesInput,
  DefineCoinagesSummary,
  DefineContext,
  DefineTally,
  Described,
} from "./define-coinages.types";
import type { BatchResult, BatchState } from "@codebase/inference";
import type { z } from "zod";

/**
 * Writes a definition for each approved reading that lacks one, from its
 * composition, as a resumable graph run.
 *
 * Each batch is recorded before the next, so a spent quota loses nothing. A
 * person's definition is never touched.
 */
@Injectable()
export class DefineCoinagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
    @Inject(MODEL) private readonly model: Model,
    private readonly describePartsService: DescribePartsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Writes the next batch of readings' definitions, or ends the run when none is left. */
  private async defineBatch(
    state: BatchState,
    { batchSize, surveyId, tally }: DefineContext,
  ): Promise<"done" | BatchResult<BatchState>> {
    const readings = await this.dataSource.query<AwaitingCoinage[]>(
      AWAITING_SQL,
      [
        surveyId ?? null,
        state.cursor,
        Math.min(batchSize, state.budget ?? Number.POSITIVE_INFINITY),
      ],
    );
    const last = readings.at(-1);

    if (last === undefined) {
      return "done";
    }

    const described = await this.describe(readings);

    await this.defineGroup(described, tally);

    return { cursor: last.id, processed: state.processed + readings.length };
  }

  /** Sends one group to the writer and records what its reply holds, adding to the tally. */
  private async defineGroup(
    group: readonly Described[],
    tally: DefineTally,
  ): Promise<void> {
    const reply = await this.reply(group);

    tally.requests += 1;

    const named =
      reply === undefined
        ? undefined
        : this.interpretReply(reply, group.length);

    for (const [index, reading] of group.entries()) {
      const reason =
        named === undefined
          ? FAILURE_REASONS.badReply
          : await this.recordOne(reading, named[index]);

      if (reason === undefined) {
        tally.written += 1;
      } else {
        tally.failed.push({
          coinageId: reading.id,
          form: reading.form,
          reason,
        });
      }
    }
  }

  /** Describes each reading from its parts, in the order given. */
  private async describe(
    readings: readonly AwaitingCoinage[],
  ): Promise<Described[]> {
    const rows = await this.dataSource.query<PartRow[]>(DESCRIPTION_PARTS_SQL, [
      readings.map(({ id }) => id),
      ROOT_GLOSS_LIMIT,
    ]);

    return this.describePartsService
      .groupDescriptions(readings, rows)
      .map(({ coinageId, description, form }) => ({
        description,
        form,
        id: coinageId,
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

  /** Records one reading's definition; the reason it was not, or undefined. */
  private async recordOne(
    reading: Described,
    text: string | undefined,
  ): Promise<string | undefined> {
    if (text === undefined) return FAILURE_REASONS.missing;

    const checked = this.checkDefinition(text);

    if ("reason" in checked) return checked.reason;

    const written = await this.dataSource.query<{ id: string }[]>(
      SET_DEFINITION_SQL,
      [reading.id, checked.definition],
    );

    // A person's decision or definition got there first.
    return written.length === 0 ? FAILURE_REASONS.changed : undefined;
  }

  /** The writer's structured reply to a group, or nothing when it fits no schema; other errors surface, a spent quota included. */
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

  /** Writes definitions for approved readings from where the last run of the same arguments stopped; a quota or budget stop is no error. */
  async defineCoinages(
    input: DefineCoinagesInput,
  ): Promise<DefineCoinagesSummary> {
    const { batchSize, limit, surveyId } =
      defineCoinagesInputSchema.parse(input);
    const tally: DefineTally = { failed: [], requests: 0, written: 0 };
    const graph = await this.graphRuns.batchLoop<BatchState>({
      nextBatch: async (state) =>
        this.defineBatch(state, { batchSize, surveyId, tally }),
    });
    const outcome = await this.graphRuns.run(
      graph,
      {
        arguments: surveyId === undefined ? {} : { surveyId },
        command: "review-define",
      },
      { budget: limit, initial: { cursor: null, processed: 0 } },
    );

    return {
      failed: tally.failed,
      finished: outcome.finished,
      model: this.model.generationModel,
      quotaExhausted: outcome.stoppedBy === "quota",
      requests: tally.requests,
      resumed: outcome.resumed,
      version: this.model.generationVersion,
      written: tally.written,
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
